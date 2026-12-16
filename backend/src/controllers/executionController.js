const mongoose = require("mongoose");
const Workflow = require("../models/Workflow");
const Execution = require("../models/Execution");
const { executeWorkflow } = require("../services/workflowExecutor");

const runWorkflow = async (req, res) => {
  let execution;

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow ID.",
      });
    }

    const workflow = await Workflow.findById(id);

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found.",
      });
    }

    execution = await Execution.create({
      workflow: workflow._id,
      status: "running",
      startedAt: new Date(),
    });

    const result = await executeWorkflow(workflow);

    execution.status = result.success ? "completed" : "failed";
    execution.logs = result.logs;
    execution.completedAt = new Date();
    execution.duration =
      execution.completedAt.getTime() - execution.startedAt.getTime();

    await execution.save();

    return res.status(result.success ? 200 : 422).json({
      success: result.success,
      message: result.success
        ? "Workflow executed successfully."
        : result.message,
      execution,
    });
  } catch (error) {
    console.error("Workflow execution error:", error.message);

    if (execution) {
      execution.status = "failed";
      execution.completedAt = new Date();
      execution.duration =
        execution.completedAt.getTime() - execution.startedAt.getTime();

      try {
        await execution.save();
      } catch (saveError) {
        console.error("Failed to save execution:", saveError.message);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Unable to execute workflow.",
    });
  }
};

const getWorkflowExecutions = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow ID.",
      });
    }

    const workflowExists = await Workflow.exists({ _id: id });

    if (!workflowExists) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found.",
      });
    }

    const executions = await Execution.find({
      workflow: id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: executions.length,
      executions,
    });
  } catch (error) {
    console.error("Execution history error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve execution history.",
    });
  }
};

module.exports = {
  runWorkflow,
  getWorkflowExecutions,
};
