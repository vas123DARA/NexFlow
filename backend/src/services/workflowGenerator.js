const generateWorkflow = (prompt) => {
  const input = prompt.toLowerCase();

  let workflow;

  if (input.includes("leave")) {
    workflow = {
      name: "Leave Management Workflow",
      description: "Automates employee leave requests and manager approvals.",
      nodes: [
        {
          id: "1",
          type: "trigger",
          position: { x: 250, y: 50 },
          data: {
            label: "Leave Request Submitted",
            event: "Leave request submitted",
          },
        },
        {
          id: "2",
          type: "action",
          position: { x: 250, y: 180 },
          data: {
            label: "Validate Leave Balance",
            operation: "Update record",
          },
        },
        {
          id: "3",
          type: "approval",
          position: { x: 250, y: 310 },
          data: {
            label: "Manager Approval",
            role: "Manager",
          },
        },
        {
          id: "4",
          type: "action",
          position: { x: 250, y: 440 },
          data: {
            label: "Send Notification",
            operation: "Send notification",
          },
        },
      ],
      edges: [
        { id: "e1-2", source: "1", target: "2" },
        { id: "e2-3", source: "2", target: "3" },
        { id: "e3-4", source: "3", target: "4" },
      ],
    };
  } else if (input.includes("expense")) {
    workflow = {
      name: "Expense Approval Workflow",
      description: "Automates employee expense submissions and approvals.",
      nodes: [
        {
          id: "1",
          type: "trigger",
          position: { x: 250, y: 50 },
          data: {
            label: "Expense Submitted",
            event: "Expense submitted",
          },
        },
        {
          id: "2",
          type: "action",
          position: { x: 250, y: 180 },
          data: {
            label: "Validate Expense",
            operation: "Update record",
          },
        },
        {
          id: "3",
          type: "approval",
          position: { x: 250, y: 310 },
          data: {
            label: "Manager Approval",
            role: "Manager",
          },
        },
        {
          id: "4",
          type: "action",
          position: { x: 250, y: 440 },
          data: {
            label: "Notify Employee",
            operation: "Send notification",
          },
        },
      ],
      edges: [
        { id: "e1-2", source: "1", target: "2" },
        { id: "e2-3", source: "2", target: "3" },
        { id: "e3-4", source: "3", target: "4" },
      ],
    };
  } else if (input.includes("it access") || input.includes("access request")) {
    workflow = {
      name: "IT Access Request Workflow",
      description: "Automates IT access requests and admin approvals.",
      nodes: [
        {
          id: "1",
          type: "trigger",
          position: { x: 250, y: 50 },
          data: {
            label: "IT Access Requested",
            event: "IT access requested",
          },
        },
        {
          id: "2",
          type: "approval",
          position: { x: 250, y: 180 },
          data: {
            label: "Admin Approval",
            role: "Admin",
          },
        },
        {
          id: "3",
          type: "action",
          position: { x: 250, y: 310 },
          data: {
            label: "Send Access Notification",
            operation: "Send notification",
          },
        },
      ],
      edges: [
        { id: "e1-2", source: "1", target: "2" },
        { id: "e2-3", source: "2", target: "3" },
      ],
    };
  } else {
    return {
      success: false,
      message:
        "I couldn't identify this workflow type. Try describing a leave, expense, or IT access request.",
    };
  }

  return {
    success: true,
    workflow,
  };
};

module.exports = { generateWorkflow };
