const mongoose = require("mongoose");
const Task = require("../models/Task");

const VALID_STATUSES = ["pending", "in-progress", "completed"];

function buildTaskQuery(userId, query) {
  const filters = { user: userId };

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
    const { title, description = "", status = "pending" } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid task status" });
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status
    });

    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
}

async function getTasks(req, res, next) {
  try {
    if (req.query.status && req.query.status !== "all" && !VALID_STATUSES.includes(req.query.status)) {
      return res.status(400).json({ message: "Invalid task status" });
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 50);
    const skip = (page - 1) * limit;
    const filters = buildTaskQuery(req.user._id, req.query);

    const [tasks, total] = await Promise.all([
      Task.find(filters).sort({ createdAt: -1 }).skip(skip).limit(limit),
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

    const updates = {};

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

    const task = await Task.findOneAndUpdate(
      { _id: id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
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

    const task = await Task.findOneAndDelete({ _id: id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = { createTask, getTasks, updateTask, deleteTask };

