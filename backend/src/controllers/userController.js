const User = require("../models/User");

function serializeMember(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive
  };
}

async function getMembers(req, res, next) {
  try {
    const users = await User.find({}).select("name email role").sort({ name: 1 }).limit(100);
    res.json({ members: users.map(serializeMember) });
  } catch (error) {
    next(error);
  }
}

async function inviteMember(req, res, next) {
  try {
    const { name, email } = req.body;
    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const temporaryPassword = `Invite!${Math.random().toString(36).slice(2)}9`;
    const member = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: temporaryPassword,
      role: "NORMAL_USER",
      invitedBy: req.user._id
    });

    res.status(201).json({ member: serializeMember(member) });
  } catch (error) {
    next(error);
  }
}

async function updateMember(req, res, next) {
  try {
    const updates = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) updates.name = req.body.name.trim();
    if (typeof req.body.email === "string" && req.body.email.trim()) updates.email = req.body.email.trim().toLowerCase();
    if (typeof req.body.isActive === "boolean") updates.isActive = req.body.isActive;
    if (["ADMIN", "NORMAL_USER"].includes(req.body.role)) updates.role = req.body.role;
    const member = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!member) return res.status(404).json({ message: "User not found" });
    res.json({ member: serializeMember(member) });
  } catch (error) { next(error); }
}

module.exports = { getMembers, inviteMember, updateMember };
