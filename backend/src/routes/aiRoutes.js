const express = require("express");

const { generateWorkflowController } = require("../controllers/aiController");

const router = express.Router();

router.post("/generate-workflow", generateWorkflowController);

module.exports = router;
