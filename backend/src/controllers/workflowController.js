const mongoose = require("mongoose");
const Workflow = require("../models/Workflow");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const validateWorkflowInput = (body, isUpdate = false) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Invalid request body.";
  }

  const allowedFields = ["name", "description", "status", "nodes", "edges"];

  const invalidField = Object.keys(body).find(
    (field) => !allowedFields.includes(field),
  );

  if (invalidField) {
    return `Unexpected field: ${invalidField}`;
  }

  if (!isUpdate || body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      return "Workflow name is required.";
    }
  }

  if (body.description !== undefined && typeof body.description !== "string") {
    return "Description must be a string.";
  }

  if (
    body.status !== undefined &&
    !["draft", "active", "inactive"].includes(body.status)
  ) {
    return "Invalid workflow status.";
  }

  if (body.nodes !== undefined && !Array.isArray(body.nodes)) {
    return "Nodes must be an array.";
  }

  if (body.edges !== undefined && !Array.isArray(body.edges)) {
    return "Edges must be an array.";
  }

  return null;
};

// Create workflow
const createWorkflow = async (req, res) => {
  try {
    const validationError = validateWorkflowInput(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const workflow = await Workflow.create(req.body);

    return res.status(201).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create workflow.",
    });
  }
};

// Get all workflows
const getWorkflows = async (req, res) => {
  try {
    const workflows = await Workflow.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: workflows.length,
      data: workflows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve workflows.",
    });
  }
};

// Get workflow by ID
const getWorkflowById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow ID.",
      });
    }

    const workflow = await Workflow.findById(req.params.id);

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve workflow.",
    });
  }
};

// Update workflow
const updateWorkflow = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow ID.",
      });
    }

    const validationError = validateWorkflowInput(req.body, true);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const workflow = await Workflow.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update workflow.",
    });
  }
};

// Delete workflow
const deleteWorkflow = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow ID.",
      });
    }

    const workflow = await Workflow.findByIdAndDelete(req.params.id);

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Workflow deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete workflow.",
    });
  }
};

module.exports = {
  createWorkflow,
  getWorkflows,
  getWorkflowById,
  updateWorkflow,
  deleteWorkflow,
};
