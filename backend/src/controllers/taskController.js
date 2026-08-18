const mongoose = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/User");
const Notification = require("../models/Notification");

const VALID_STATUSES = ["todo", "pending", "in-progress", "completed", "overdue"];

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

async function markOverdueTasks() {
  const overdueTasks = await Task.find(
    { endDate: { $lt: startOfToday() }, status: { $nin: ["completed", "DONE", "overdue"] } },
    "title assignedTo"
  ).lean();
  if (!overdueTasks.length) return;
  await Task.updateMany({ _id: { $in: overdueTasks.map((task) => task._id) } }, { $set: { status: "overdue" } });
  await Notification.insertMany(overdueTasks.filter((task) => task.assignedTo).map((task) => ({ recipient: task.assignedTo, task: task._id, type: "overdue", message: `Task “${task.title}” is overdue` })), { ordered: false });
}

function buildTaskQuery(user, query) {
  const filters = user.role === "ADMIN" ? {} : { assignedTo: user._id };

  if (query.status && query.status !== "all") {
    filters.status = query.status;
  }

  if (query.search) {
    const pattern = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filters.$or = [
      { title: { $regex: pattern, $options: "i" } },
      { description: { $regex: pattern, $options: "i" } }
    ];
  }

  return filters;
}

async function createTask(req, res, next) {
  try {
    const { title, description = "", status = "pending", assignedTo = null, startDate = null, endDate = null } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    if (req.user.role !== "ADMIN" && (assignedTo || startDate || endDate)) {
      return res.status(403).json({ message: "Only admins can assign or schedule tasks" });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid task status" });
    }

    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({ message: "End date cannot be before start date" });
    }

    if (req.user.role !== "ADMIN" && assignedTo && assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You cannot assign tasks to other users" });
    }
    const assigneeId = req.user.role === "ADMIN" ? assignedTo || req.user._id : req.user._id;
    if (assigneeId && !(await User.exists({ _id: assigneeId, isActive: true }))) {
      return res.status(400).json({ message: "Assigned user was not found" });
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      assignedTo: assigneeId,
      startDate,
      endDate
    });
    if (assigneeId.toString() !== req.user._id.toString()) {
      await Notification.create({ recipient: assigneeId, task: task._id, type: "assigned", message: `You were assigned “${task.title}”` });
    }

    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
}

async function getTasks(req, res, next) {
  try {
    await markOverdueTasks();
    if (req.query.status && req.query.status !== "all" && !VALID_STATUSES.includes(req.query.status)) {
      return res.status(400).json({ message: "Invalid task status" });
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 50);
    const skip = (page - 1) * limit;
    const filters = buildTaskQuery(req.user, req.query);

    const [tasks, total] = await Promise.all([
      Task.find(filters).populate("assignedTo", "name email role").populate("comments.author", "name").sort({ createdAt: -1 }).skip(skip).limit(limit),
      Task.countDocuments(filters)
    ]);

    res.json({
      tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1)
      }
    });
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid task id" });
    }

    const taskScope = { _id: id, ...(req.user.role === "ADMIN" ? {} : { assignedTo: req.user._id }) };
    const existingTask = await Task.findOne(taskScope);
    if (!existingTask) return res.status(404).json({ message: "Task not found" });

    const updates = {};

    const isAdmin = req.user.role === "ADMIN";
    if (!isAdmin && (Object.prototype.hasOwnProperty.call(req.body, "title") || Object.prototype.hasOwnProperty.call(req.body, "description") || Object.prototype.hasOwnProperty.call(req.body, "startDate") || Object.prototype.hasOwnProperty.call(req.body, "endDate"))) {
      return res.status(403).json({ message: "You can only update the status, comments, or attachments on assigned tasks" });
    }

    const nextStartDate = req.body.startDate ?? existingTask.startDate;
    const nextEndDate = req.body.endDate ?? existingTask.endDate;
    if (isAdmin && nextStartDate && nextEndDate && new Date(nextEndDate) < new Date(nextStartDate)) {
      return res.status(400).json({ message: "End date cannot be before start date" });
    }
    if (isAdmin && Object.prototype.hasOwnProperty.call(req.body, "startDate")) updates.startDate = nextStartDate;
    if (isAdmin && Object.prototype.hasOwnProperty.call(req.body, "endDate")) updates.endDate = nextEndDate;

    if (Object.prototype.hasOwnProperty.call(req.body, "title")) {
      if (!req.body.title || !req.body.title.trim()) {
        return res.status(400).json({ message: "Title cannot be empty" });
      }
      updates.title = req.body.title;
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "description")) {
      updates.description = req.body.description || "";
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "status")) {
      if (!VALID_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid task status" });
      }
      updates.status = req.body.status;
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "assignedTo")) {
      if (!isAdmin) {
        return res.status(403).json({ message: "You cannot reassign tasks" });
      }
      if (req.body.assignedTo && !(await User.exists({ _id: req.body.assignedTo }))) {
        return res.status(400).json({ message: "Assigned user was not found" });
      }
      updates.assignedTo = req.body.assignedTo || null;
    }

    if (typeof req.body.comment === "string" && req.body.comment.trim()) {
      updates.$push = { comments: { body: req.body.comment.trim(), author: req.user._id } };
    }

    if (req.body.attachment?.name && req.body.attachment?.url) {
      updates.$push = { ...(updates.$push || {}), attachments: { name: req.body.attachment.name, url: req.body.attachment.url, addedBy: req.user._id } };
    }

    const task = await Task.findOneAndUpdate(
      taskScope,
      updates,
      { new: true, runValidators: true }
    ).populate("assignedTo", "name email role").populate("comments.author", "name");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (updates.status && updates.status !== existingTask.status && task.assignedTo && task.assignedTo._id.toString() !== req.user._id.toString()) {
      await Notification.create({ recipient: task.assignedTo._id, task: task._id, type: "status", message: `“${task.title}” changed to ${updates.status}` });
    }
    if (req.body.comment && task.user.toString() !== req.user._id.toString()) {
      await Notification.create({ recipient: task.user, task: task._id, type: "comment", message: `A comment was added to “${task.title}”` });
    }
    res.json({ task });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid task id" });
    }

    if (req.user.role !== "ADMIN") return res.status(403).json({ message: "Only admins can delete tasks" });
    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function getAnalytics(req, res, next) {
  try {
    await markOverdueTasks();
    const now = new Date();
    const [total, completed, pending, overdue, byAssignee] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: "completed" }),
      Task.countDocuments({ status: { $in: ["todo", "pending", "in-progress"] } }),
      Task.countDocuments({ endDate: { $lt: now }, status: { $ne: "completed" } }),
      Task.aggregate([
        { $match: { assignedTo: { $ne: null } } },
        { $group: { _id: "$assignedTo", total: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } } } },
        { $sort: { completed: -1, total: -1 } },
        { $limit: 10 }
      ])
    ]);
    const members = await User.find({ _id: { $in: byAssignee.map((entry) => entry._id) } }).select("name");
    const memberNames = new Map(members.map((member) => [member._id.toString(), member.name]));
    res.json({ total, completed, pending, overdue, productivity: byAssignee.map((entry) => ({ name: memberNames.get(entry._id.toString()), total: entry.total, completed: entry.completed })) });
  } catch (error) { next(error); }
}

module.exports = { createTask, getTasks, updateTask, deleteTask, getAnalytics };
