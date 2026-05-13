const express = require("express");
const router = express.Router();
const {
  getAllTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
  getDashboard,
} = require("../controllers/taskController");
const { protect, authorize } = require("../middleware/auth");
 
// All task routes require authentication
router.use(protect);
 
// Dashboard stats (accessible by all authenticated users)
router.get("/dashboard", getDashboard);
 
// Core task routes
router.get("/", getAllTasks);
router.get("/:id", getTask);
router.post("/", authorize("admin"), createTask);
router.put("/:id", authorize("admin"), updateTask);
router.delete("/:id", authorize("admin"), deleteTask);
 
// Status update — admin OR assigned member (enforced in controller)
router.patch("/:id/status", updateTaskStatus);
 
module.exports = router;