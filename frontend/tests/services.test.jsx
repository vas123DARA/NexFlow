import { describe, test, expect, jest, beforeEach } from "@jest/globals";

import api from "../src/services/api";

import {
  getWorkflows,
  getWorkflowById,
  createWorkflow,
  updateWorkflow,
  deleteWorkflow,
} from "../src/services/workflowService";

import { generateWorkflow } from "../src/services/aiService";

import {
  runWorkflow,
  getWorkflowExecutions,
} from "../src/services/executionService";

jest.mock("../src/services/api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("API Services", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Workflow Service", () => {
    const workflow = {
      _id: "workflow-1",
      name: "Leave Management",
    };

    test("should fetch all workflows", async () => {
      api.get.mockResolvedValue({ data: [workflow] });

      const result = await getWorkflows();

      expect(api.get).toHaveBeenCalledWith("/workflows");
      expect(result).toEqual([workflow]);
    });

    test("should fetch workflow by ID", async () => {
      api.get.mockResolvedValue({ data: workflow });

      const result = await getWorkflowById("workflow-1");

      expect(api.get).toHaveBeenCalledWith("/workflows/workflow-1");
      expect(result).toEqual(workflow);
    });

    test("should create a workflow", async () => {
      api.post.mockResolvedValue({ data: workflow });

      const workflowData = {
        name: "Leave Management",
      };

      const result = await createWorkflow(workflowData);

      expect(api.post).toHaveBeenCalledWith("/workflows", workflowData);
      expect(result).toEqual(workflow);
    });

    test("should update a workflow", async () => {
      api.put.mockResolvedValue({ data: workflow });

      const workflowData = {
        name: "Updated Leave Management",
      };

      const result = await updateWorkflow("workflow-1", workflowData);

      expect(api.put).toHaveBeenCalledWith(
        "/workflows/workflow-1",
        workflowData,
      );
      expect(result).toEqual(workflow);
    });

    test("should delete a workflow", async () => {
      api.delete.mockResolvedValue({
        data: { message: "Workflow deleted successfully." },
      });

      const result = await deleteWorkflow("workflow-1");

      expect(api.delete).toHaveBeenCalledWith("/workflows/workflow-1");

      expect(result.message).toBe("Workflow deleted successfully.");
    });

    test("should propagate API errors", async () => {
      const error = new Error("Unable to fetch workflows.");

      api.get.mockRejectedValue(error);

      await expect(getWorkflows()).rejects.toThrow(
        "Unable to fetch workflows.",
      );
    });
  });

  describe("AI Service", () => {
    test("should generate a workflow from a prompt", async () => {
      const responseData = {
        success: true,
        workflow: {
          name: "Leave Management Workflow",
        },
      };

      api.post.mockResolvedValue({ data: responseData });

      const result = await generateWorkflow(
        "Create a leave management workflow",
      );

      expect(api.post).toHaveBeenCalledWith("/ai/generate-workflow", {
        prompt: "Create a leave management workflow",
      });

      expect(result).toEqual(responseData);
    });

    test("should propagate workflow generation errors", async () => {
      api.post.mockRejectedValue(new Error("Workflow generation failed"));

      await expect(generateWorkflow("Create a workflow")).rejects.toThrow(
        "Workflow generation failed",
      );
    });
  });

  describe("Execution Service", () => {
    test("should run a workflow", async () => {
      const responseData = {
        success: true,
        message: "Workflow executed successfully.",
      };

      api.post.mockResolvedValue({ data: responseData });

      const result = await runWorkflow("workflow-1");

      expect(api.post).toHaveBeenCalledWith("/executions/workflow-1/run");

      expect(result).toEqual(responseData);
    });

    test("should fetch workflow execution history", async () => {
      const responseData = {
        success: true,
        count: 1,
        executions: [],
      };

      api.get.mockResolvedValue({ data: responseData });

      const result = await getWorkflowExecutions("workflow-1");

      expect(api.get).toHaveBeenCalledWith("/executions/workflow-1/history");

      expect(result).toEqual(responseData);
    });

    test("should propagate execution errors", async () => {
      api.post.mockRejectedValue(new Error("Execution failed"));

      await expect(runWorkflow("workflow-1")).rejects.toThrow(
        "Execution failed",
      );
    });
  });
});
