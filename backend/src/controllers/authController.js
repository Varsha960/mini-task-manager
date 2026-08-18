const User = require("../models/User");
const { serializeUser, signToken } = require("../utils/auth");
const { getPasswordRequirementsMessage, isStrongPassword } = require("../utils/password");

async function signup(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: getPasswordRequirementsMessage() });
    }

    const isFirstUser = (await User.countDocuments()) === 0;
    const user = await User.create({ name, email, password, role: isFirstUser ? "ADMIN" : "NORMAL_USER" });
    res.status(201).json({
      user: serializeUser(user),
      token: signToken(user._id)
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Ensure existing installations have one administrator after RBAC is added.
    // Once an admin exists, all subsequent accounts retain their stored role.
    const hasAdmin = await User.exists({ role: "ADMIN" });
    if (!hasAdmin && user.role !== "ADMIN") {
      user.role = "ADMIN";
      await user.save();
    }

    res.json({
      user: serializeUser(user),
      token: signToken(user._id)
    });
  } catch (error) {
    next(error);
  }
}

async function me(req, res) {
  res.json({ user: serializeUser(req.user) });
}

module.exports = { signup, login, me };
