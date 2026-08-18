const Notification = require("../models/Notification");

async function listNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ recipient: req.user._id }).populate("task", "title").sort({ createdAt: -1 }).limit(30);
    const unread = await Notification.countDocuments({ recipient: req.user._id, readAt: null });
    res.json({ notifications, unread });
  } catch (error) { next(error); }
}

async function markNotificationRead(req, res, next) {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { readAt: new Date() });
    res.status(204).send();
  } catch (error) { next(error); }
}

module.exports = { listNotifications, markNotificationRead };
