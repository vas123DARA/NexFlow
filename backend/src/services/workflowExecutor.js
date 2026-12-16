const executeWorkflow = async (workflow) => {
  const executionLogs = [];
  const executedNodes = new Set();

  let currentNode = null;

  try {
    const nodes = workflow.nodes || [];
    const edges = workflow.edges || [];

    if (nodes.length === 0) {
      throw new Error("Workflow has no nodes to execute.");
    }

    const triggerNodes = nodes.filter((node) => node.type === "trigger");

    if (triggerNodes.length !== 1) {
      throw new Error("Workflow must contain exactly one trigger node.");
    }

    currentNode = triggerNodes[0];

    while (currentNode) {
      if (executedNodes.has(currentNode.id)) {
        throw new Error("Circular workflow connection detected.");
      }

      executedNodes.add(currentNode.id);

      executionLogs.push({
        nodeId: currentNode.id,
        nodeLabel: currentNode.data?.label || currentNode.type,
        status: "completed",
        message: `${currentNode.data?.label || currentNode.type} executed successfully.`,
        executedAt: new Date(),
      });

      const outgoingEdges = edges.filter(
        (edge) => edge.source === currentNode.id,
      );

      if (outgoingEdges.length > 1) {
        throw new Error(
          "Multiple outgoing connections are not supported by the current execution engine.",
        );
      }

      if (outgoingEdges.length === 0) {
        currentNode = null;
        continue;
      }

      const nextNode = nodes.find(
        (node) => node.id === outgoingEdges[0].target,
      );

      if (!nextNode) {
        throw new Error("Connected workflow node not found.");
      }

      currentNode = nextNode;
    }

    return {
      success: true,
      logs: executionLogs,
    };
  } catch (error) {
    if (currentNode && !executedNodes.has(currentNode.id)) {
      executionLogs.push({
        nodeId: currentNode.id,
        nodeLabel: currentNode.data?.label || currentNode.type,
        status: "failed",
        message: error.message,
        executedAt: new Date(),
      });
    }

    return {
      success: false,
      logs: executionLogs,
      message: error.message,
    };
  }
};

module.exports = { executeWorkflow };
