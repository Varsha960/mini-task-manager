const express = require("express");
const { getMembers, inviteMember, updateMember } = require("../controllers/userController");
const { protect, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect, requireAdmin);
router.route("/").get(getMembers).post(inviteMember);
router.patch("/:id", updateMember);

module.exports = router;
