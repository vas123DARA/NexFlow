const mongoose = require("mongoose");

const nodeSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["trigger", "action", "approval", "condition"],
      required: true,
    },
    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { _id: false },
);

const edgeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    source: { type: String, required: true },
    target: { type: String, required: true },
    sourceHandle: String,
    targetHandle: String,
    label: String,
    type: String,
  },
  { _id: false },
);

const workflowSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Workflow name is required"],
      trim: true,
      minlength: [3, "Workflow name must contain at least 3 characters."],
      maxlength: [100, "Workflow name cannot exceed 100 characters."],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Description cannot exceed 500 characters."],
    },
    status: {
      type: String,
      enum: ["draft", "active", "inactive"],
      default: "draft",
    },
    nodes: {
      type: [nodeSchema],
      default: [],
      validate: {
        validator: (nodes) => nodes.length <= 50,
        message: "A workflow cannot contain more than 50 nodes.",
      },
    },
    edges: {
      type: [edgeSchema],
      default: [],
      validate: {
        validator: (edges) => edges.length <= 100,
        message: "A workflow cannot contain more than 100 connections.",
      },
    },
  },
  { timestamps: true },
);

// Validate unique node and edge IDs and valid connections.
workflowSchema.pre("validate", function () {
  const nodeIds = this.nodes.map((node) => node.id);
  const edgeIds = this.edges.map((edge) => edge.id);

  if (new Set(nodeIds).size !== nodeIds.length) {
    this.invalidate("nodes", "Node IDs must be unique.");
  }

  if (new Set(edgeIds).size !== edgeIds.length) {
    this.invalidate("edges", "Edge IDs must be unique.");
  }

  const validNodeIds = new Set(nodeIds);

  this.edges.forEach((edge, index) => {
    if (!validNodeIds.has(edge.source) || !validNodeIds.has(edge.target)) {
      this.invalidate(
        `edges.${index}`,
        "Connections must reference existing workflow nodes.",
      );
    }
  });
});

module.exports = mongoose.model("Workflow", workflowSchema);
