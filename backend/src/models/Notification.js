const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", default: null },
  type: { type: String, enum: ["assigned", "status", "overdue", "comment"], required: true },
  message: { type: String, required: true, trim: true },
  readAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

notificationSchema.index({ recipient: 1, createdAt: -1 });
module.exports = mongoose.model("Notification", notificationSchema);
