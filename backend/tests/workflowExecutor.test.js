const { executeWorkflow } = require("../src/services/workflowExecutor");

describe("Workflow Executor", () => {
  const createNode = (id, type, label) => ({
    id,
    type,
    data: { label },
  });

  test("should execute a valid workflow", async () => {
    const workflow = {
      nodes: [
        createNode("1", "trigger", "Request Submitted"),
        createNode("2", "approval", "Manager Approval"),
      ],
      edges: [{ source: "1", target: "2" }],
    };

    const result = await executeWorkflow(workflow);

    expect(result.success).toBe(true);
    expect(result.logs).toHaveLength(2);
    expect(result.logs.every((log) => log.status === "completed")).toBe(true);
  });

  test("should reject a workflow without nodes", async () => {
    const result = await executeWorkflow({
      nodes: [],
      edges: [],
    });

    expect(result.success).toBe(false);
    expect(result.message).toBe("Workflow has no nodes to execute.");
  });

  test("should reject a workflow without a trigger", async () => {
    const result = await executeWorkflow({
      nodes: [createNode("1", "action", "Send Notification")],
      edges: [],
    });

    expect(result.success).toBe(false);
    expect(result.message).toBe(
      "Workflow must contain exactly one trigger node.",
    );
  });

  test("should reject a workflow with multiple triggers", async () => {
    const result = await executeWorkflow({
      nodes: [
        createNode("1", "trigger", "First Trigger"),
        createNode("2", "trigger", "Second Trigger"),
      ],
      edges: [],
    });

    expect(result.success).toBe(false);
    expect(result.message).toBe(
      "Workflow must contain exactly one trigger node.",
    );
  });

  test("should reject multiple outgoing connections", async () => {
    const result = await executeWorkflow({
      nodes: [
        createNode("1", "trigger", "Request Submitted"),
        createNode("2", "action", "Action One"),
        createNode("3", "action", "Action Two"),
      ],
      edges: [
        { source: "1", target: "2" },
        { source: "1", target: "3" },
      ],
    });

    expect(result.success).toBe(false);
    expect(result.message).toContain(
      "Multiple outgoing connections are not supported",
    );
  });

  test("should reject circular connections", async () => {
    const result = await executeWorkflow({
      nodes: [
        createNode("1", "trigger", "Request Submitted"),
        createNode("2", "action", "Validate Request"),
      ],
      edges: [
        { source: "1", target: "2" },
        { source: "2", target: "1" },
      ],
    });

    expect(result.success).toBe(false);
    expect(result.message).toBe("Circular workflow connection detected.");
  });

  test("should reject connections to missing nodes", async () => {
    const result = await executeWorkflow({
      nodes: [createNode("1", "trigger", "Request Submitted")],
      edges: [{ source: "1", target: "999" }],
    });

    expect(result.success).toBe(false);
    expect(result.message).toBe("Connected workflow node not found.");
  });

  test("should use node type when label is missing", async () => {
    const result = await executeWorkflow({
      nodes: [
        {
          id: "1",
          type: "trigger",
          data: {},
        },
      ],
      edges: [],
    });

    expect(result.success).toBe(true);
    expect(result.logs[0].nodeLabel).toBe("trigger");
  });

  test("should handle missing nodes and edges properties", async () => {
    const result = await executeWorkflow({});

    expect(result.success).toBe(false);
    expect(result.message).toBe("Workflow has no nodes to execute.");
  });
});
