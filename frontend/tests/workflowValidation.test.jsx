import { describe, test, expect } from "@jest/globals";
import { validateWorkflow } from "../src/utils/workflowValidation";

describe("Workflow Validation", () => {
  const validWorkflow = {
    name: "Leave Management",
    nodes: [
      {
        id: "1",
        type: "trigger",
        data: {
          label: "Leave Request Submitted",
          event: "Leave request submitted",
        },
      },
      {
        id: "2",
        type: "action",
        data: {
          label: "Validate Leave Balance",
          operation: "Validate balance",
        },
      },
    ],
    edges: [],
  };

  test("should return no errors for a valid workflow", () => {
    expect(validateWorkflow(validWorkflow)).toEqual([]);
  });

  test("should reject an empty workflow name", () => {
    const workflow = { ...validWorkflow, name: "" };

    expect(validateWorkflow(workflow)).toContain("Workflow name is required.");
  });

  test("should reject a workflow without nodes", () => {
    const workflow = { ...validWorkflow, nodes: [] };

    expect(validateWorkflow(workflow)).toContain(
      "Add at least one node to the workflow.",
    );
  });

  test("should require a trigger node", () => {
    const workflow = {
      ...validWorkflow,
      nodes: [validWorkflow.nodes[1]],
    };

    expect(validateWorkflow(workflow)).toContain(
      "Workflow must contain a trigger node.",
    );
  });

  test("should reject multiple trigger nodes", () => {
    const workflow = {
      ...validWorkflow,
      nodes: [
        validWorkflow.nodes[0],
        {
          ...validWorkflow.nodes[0],
          id: "3",
        },
      ],
    };

    expect(validateWorkflow(workflow)).toContain(
      "Workflow can contain only one trigger node.",
    );
  });

  test("should require the trigger node to be first", () => {
    const workflow = {
      ...validWorkflow,
      nodes: [...validWorkflow.nodes].reverse(),
    };

    expect(validateWorkflow(workflow)).toContain(
      "The trigger node must be the first node.",
    );
  });

  test("should reject nodes without labels", () => {
    const workflow = {
      ...validWorkflow,
      nodes: [
        validWorkflow.nodes[0],
        {
          ...validWorkflow.nodes[1],
          data: { label: "" },
        },
      ],
    };

    expect(validateWorkflow(workflow)).toContain("Node 2 must have a label.");
  });

  test("should require trigger event configuration", () => {
    const workflow = {
      ...validWorkflow,
      nodes: [
        {
          ...validWorkflow.nodes[0],
          data: { label: "Trigger" },
        },
      ],
    };

    expect(validateWorkflow(workflow)).toContain(
      "Trigger node must have an event configured.",
    );
  });

  test("should require action operation configuration", () => {
    const workflow = {
      ...validWorkflow,
      nodes: [
        validWorkflow.nodes[0],
        {
          ...validWorkflow.nodes[1],
          data: { label: "Action" },
        },
      ],
    };

    expect(validateWorkflow(workflow)).toContain(
      "Action node must have an operation configured.",
    );
  });
});
