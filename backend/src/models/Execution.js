const mongoose = require("mongoose");

const executionLogSchema = new mongoose.Schema(
  {
    nodeId: {
      type: String,
      required: true,
    },
    nodeLabel: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["completed", "failed"],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    executedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const executionSchema = new mongoose.Schema(
  {
    workflow: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workflow",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "running", "completed", "failed"],
      default: "pending",
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    duration: {
      type: Number,
      default: null,
    },
    logs: {
      type: [executionLogSchema],
      default: [],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Execution", executionSchema);
