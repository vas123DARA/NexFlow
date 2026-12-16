const Workflow = require("../models/Workflow");
const Execution = require("../models/Execution");

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalWorkflows,
      activeWorkflows,
      completedExecutions,
      pendingExecutions,
      failedExecutions,
      recentWorkflows,
      recentExecutions,
    ] = await Promise.all([
      Workflow.countDocuments(),

      Workflow.countDocuments({ status: "active" }),

      Execution.countDocuments({ status: "completed" }),

      Execution.countDocuments({
        status: { $in: ["pending", "running"] },
      }),

      Execution.countDocuments({ status: "failed" }),

      Workflow.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name description status createdAt"),

      Execution.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("workflow", "name")
        .select("workflow status startedAt completedAt duration createdAt"),
    ]);

    return res.status(200).json({
      success: true,
      statistics: {
        totalWorkflows,
        activeWorkflows,
        completedExecutions,
        pendingExecutions,
        failedExecutions,
      },
      recentWorkflows,
      recentExecutions,
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard data.",
    });
  }
};

module.exports = { getDashboardStats };
