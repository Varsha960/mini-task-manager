const express = require("express");
const { listNotifications, markNotificationRead } = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect);
router.get("/", listNotifications);
router.patch("/:id/read", markNotificationRead);
module.exports = router;
