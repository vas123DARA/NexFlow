const express = require("express");

const {
  runWorkflow,
  getWorkflowExecutions,
} = require("../controllers/executionController");

const router = express.Router();

router.post("/:id/run", runWorkflow);

router.get("/:id/history", getWorkflowExecutions);

module.exports = router;
