const mongoose = require("mongoose");
 
const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    deadline: {
      type: Date,
      required: [true, "Project deadline is required"],
    },
    status: {
      type: String,
      enum: {
        values: ["active", "completed", "on-hold", "cancelled"],
        message: "Status must be active, completed, on-hold, or cancelled",
      },
      default: "active",
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);
 
// Virtual to get task count (used when populated)
projectSchema.virtual("taskCount", {
  ref: "Task",
  localField: "_id",
  foreignField: "projectId",
  count: true,
});
 
module.exports = mongoose.model("Project", projectSchema);