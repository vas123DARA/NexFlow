const { generateWorkflow } = require("../services/workflowGenerator");

const generateWorkflowController = (req, res) => {
  try {
    const { prompt } = req.body || {};

    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a workflow description.",
      });
    }

    if (prompt.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Workflow description cannot exceed 500 characters.",
      });
    }

    const result = generateWorkflow(prompt.trim());

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error("Workflow generation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate workflow. Please try again.",
    });
  }
};

module.exports = { generateWorkflowController };
