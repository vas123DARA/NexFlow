export const validateWorkflow = ({ name, nodes }) => {
  const errors = [];

  // Check workflow name
  if (!name || !name.trim()) {
    errors.push("Workflow name is required.");
  }

  // Check whether nodes exist
  if (!nodes || nodes.length === 0) {
    errors.push("Add at least one node to the workflow.");
    return errors;
  }

  // Check trigger count
  const triggerNodes = nodes.filter((node) => node.type === "trigger");

  if (triggerNodes.length === 0) {
    errors.push("Workflow must contain a trigger node.");
  }

  if (triggerNodes.length > 1) {
    errors.push("Workflow can contain only one trigger node.");
  }

  // Check first node
  if (nodes[0].type !== "trigger") {
    errors.push("The trigger node must be the first node.");
  }

  // Check node configuration
  nodes.forEach((node, index) => {
    if (!node.data?.label?.trim()) {
      errors.push(`Node ${index + 1} must have a label.`);
    }

    if (node.type === "trigger" && !node.data?.event) {
      errors.push("Trigger node must have an event configured.");
    }

    if (node.type === "action" && !node.data?.operation) {
      errors.push("Action node must have an operation configured.");
    }

    if (node.type === "approval" && !node.data?.role) {
      errors.push("Approval node must have a role configured.");
    }

    if (node.type === "condition") {
      if (!node.data?.field || !node.data?.operator || !node.data?.value) {
        errors.push(
          "Condition node must have its field, operator and value configured.",
        );
      }
    }
  });

  return errors;
};
