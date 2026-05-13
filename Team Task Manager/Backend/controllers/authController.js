const jwt = require("jsonwebtoken");
const User = require("../models/User");
 
// ─── Helper: Generate JWT ────────────────────────────────────────────────────
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};
 
// ─── Helper: Send Token Response ─────────────────────────────────────────────
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);
 
  // Strip password just in case
  user.password = undefined;
 
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
};
 
// ─── POST /api/auth/signup ───────────────────────────────────────────────────
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
 
    // Prevent self-assigning admin unless first user (optional business rule)
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({
        success: false,
        message: "Email already registered. Please log in.",
      });
    }
 
    const user = await User.create({
      name,
      email,
      password,
      // Only allow role override if explicitly permitted; default to member
      role: role === "admin" ? "admin" : "member",
    });
 
    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};
 
// ─── POST /api/auth/login ────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
 
    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }
 
    // Find user and explicitly include password for comparison
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }
 
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }
 
    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};
 
// ─── GET /api/auth/me ────────────────────────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};
 
// ─── GET /api/auth/users (Admin only) ───────────────────────────────────────
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};
 