const express = require("express");
const {
  createTask,
  deleteTask,
  getAnalytics,
  getTasks,
  updateTask
} = require("../controllers/taskController");
const { protect, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/analytics", requireAdmin, getAnalytics);
router.route("/").get(getTasks).post(createTask);
router.route("/:id").patch(updateTask).delete(deleteTask);

module.exports = router;
