const express = require("express");
const router = express.Router();
const {
  getAllProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const { protect, authorize } = require("../middleware/auth");
 
// All project routes require authentication
router.use(protect);
 
router.get("/", getAllProjects);
router.get("/:id", getProject);
router.post("/", authorize("admin"), createProject);
router.put("/:id", authorize("admin"), updateProject);
router.delete("/:id", authorize("admin"), deleteProject);
 
module.exports = router;
 