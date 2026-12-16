const express = require("express");

const {
  createWorkflow,
  getWorkflows,
  getWorkflowById,
  updateWorkflow,
  deleteWorkflow,
} = require("../controllers/workflowController");

const router = express.Router();

router.route("/").post(createWorkflow).get(getWorkflows);

router
  .route("/:id")
  .get(getWorkflowById)
  .put(updateWorkflow)
  .delete(deleteWorkflow);

module.exports = router;
