const Task = require("../models/Task");
const Project = require("../models/Project");
 
// ─── GET /api/tasks ──────────────────────────────────────────────────────────
// Admin: all tasks | Member: only their assigned tasks
exports.getAllTasks = async (req, res, next) => {
  try {
    const { projectId, status, priority } = req.query;
    const filter = {};
 
    if (req.user.role === "member") filter.assignedTo = req.user._id;
    if (projectId) filter.projectId = projectId;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
 
    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email role")
      .populate("projectId", "title status")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });
 
    res.status(200).json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};
 
// ─── GET /api/tasks/:id ──────────────────────────────────────────────────────
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "name email role")
      .populate("projectId", "title status deadline")
      .populate("createdBy", "name email");
 
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }
 
    // Members can only view their own tasks
    if (
      req.user.role === "member" &&
      !task.assignedTo._id.equals(req.user._id)
    ) {
      return res.status(403).json({ success: false, message: "Access denied to this task." });
    }
 
    res.status(200).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};
 
// ─── POST /api/tasks (Admin only) ───────────────────────────────────────────
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, assignedTo, status, projectId } = req.body;
 
    // Ensure project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }
 
    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      status,
      projectId,
      createdBy: req.user._id,
    });
 
    await task.populate("assignedTo", "name email role");
    await task.populate("projectId", "title status");
 
    res.status(201).json({ success: true, message: "Task created.", task });
  } catch (error) {
    next(error);
  }
};
 
// ─── PUT /api/tasks/:id (Admin only) ────────────────────────────────────────
exports.updateTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, assignedTo, status, projectId } = req.body;
 
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, priority, dueDate, assignedTo, status, projectId },
      { new: true, runValidators: true }
    )
      .populate("assignedTo", "name email role")
      .populate("projectId", "title status")
      .populate("createdBy", "name email");
 
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }
 
    res.status(200).json({ success: true, message: "Task updated.", task });
  } catch (error) {
    next(error);
  }
};
 
// ─── DELETE /api/tasks/:id (Admin only) ─────────────────────────────────────
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }
 
    res.status(200).json({ success: true, message: "Task deleted." });
  } catch (error) {
    next(error);
  }
};
 
// ─── PATCH /api/tasks/:id/status (Admin + assigned Member) ──────────────────
exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
 
    if (!status) {
      return res.status(400).json({ success: false, message: "Status is required." });
    }
 
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }
 
    // Members can only update status of their own tasks
    if (
      req.user.role === "member" &&
      !task.assignedTo.equals(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update status of tasks assigned to you.",
      });
    }
 
    task.status = status;
    await task.save();
 
    await task.populate("assignedTo", "name email role");
    await task.populate("projectId", "title status");
 
    res.status(200).json({ success: true, message: "Task status updated.", task });
  } catch (error) {
    next(error);
  }
};
 
// ─── GET /api/tasks/dashboard ────────────────────────────────────────────────
exports.getDashboard = async (req, res, next) => {
  try {
    const filter = req.user.role === "member" ? { assignedTo: req.user._id } : {};
    const today = new Date();
 
    const [total, todo, inProgress, completed, overdue] = await Promise.all([
      Task.countDocuments(filter),
      Task.countDocuments({ ...filter, status: "todo" }),
      Task.countDocuments({ ...filter, status: "in-progress" }),
      Task.countDocuments({ ...filter, status: "completed" }),
      Task.countDocuments({
        ...filter,
        status: { $ne: "completed" },
        dueDate: { $lt: today },
      }),
    ]);
 
    const recentTasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("projectId", "title")
      .sort({ updatedAt: -1 })
      .limit(5);
 
    res.status(200).json({
      success: true,
      stats: { total, todo, inProgress, completed, overdue },
      recentTasks,
    });
  } catch (error) {
    next(error);
  }
};
 