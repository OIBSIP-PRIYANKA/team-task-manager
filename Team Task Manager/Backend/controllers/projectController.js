const Project = require("../models/Project");
const Task = require("../models/Task");
 
// ─── GET /api/projects ───────────────────────────────────────────────────────
// Admin: all projects | Member: only projects they're a member of
exports.getAllProjects = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "admin" ? {} : { members: req.user._id };
 
    const projects = await Project.find(filter)
      .populate("members", "name email role")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });
 
    res.status(200).json({ success: true, count: projects.length, projects });
  } catch (error) {
    next(error);
  }
};
 
// ─── GET /api/projects/:id ───────────────────────────────────────────────────
exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("members", "name email role")
      .populate("createdBy", "name email");
 
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }
 
    // Members can only view projects they belong to
    if (
      req.user.role !== "admin" &&
      !project.members.some((m) => m._id.equals(req.user._id))
    ) {
      return res.status(403).json({ success: false, message: "Access denied to this project." });
    }
 
    res.status(200).json({ success: true, project });
  } catch (error) {
    next(error);
  }
};
 
// ─── POST /api/projects (Admin only) ────────────────────────────────────────
exports.createProject = async (req, res, next) => {
  try {
    const { title, description, deadline, status, members } = req.body;
 
    const project = await Project.create({
      title,
      description,
      deadline,
      status,
      members: members || [],
      createdBy: req.user._id,
    });
 
    await project.populate("members", "name email role");
    await project.populate("createdBy", "name email");
 
    res.status(201).json({ success: true, message: "Project created.", project });
  } catch (error) {
    next(error);
  }
};
 
// ─── PUT /api/projects/:id (Admin only) ─────────────────────────────────────
exports.updateProject = async (req, res, next) => {
  try {
    const { title, description, deadline, status, members } = req.body;
 
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { title, description, deadline, status, members },
      { new: true, runValidators: true }
    )
      .populate("members", "name email role")
      .populate("createdBy", "name email");
 
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }
 
    res.status(200).json({ success: true, message: "Project updated.", project });
  } catch (error) {
    next(error);
  }
};
 
// ─── DELETE /api/projects/:id (Admin only) ──────────────────────────────────
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }
 
    // Cascade delete all tasks in this project
    await Task.deleteMany({ projectId: req.params.id });
    await project.deleteOne();
 
    res.status(200).json({
      success: true,
      message: "Project and all associated tasks deleted.",
    });
  } catch (error) {
    next(error);
  }
};
 