import { describe, test, expect } from "@jest/globals";
import workflowReducer, {
  fetchWorkflowsRequest,
  fetchWorkflowsSuccess,
  fetchWorkflowsFailure,
  createWorkflowRequest,
  createWorkflowSuccess,
  createWorkflowFailure,
  updateWorkflowRequest,
  updateWorkflowSuccess,
  updateWorkflowFailure,
  deleteWorkflowRequest,
  deleteWorkflowSuccess,
  deleteWorkflowFailure,
  setSelectedWorkflow,
  clearWorkflowError,
  fetchWorkflowByIdRequest,
  fetchWorkflowByIdSuccess,
  fetchWorkflowByIdFailure,
} from "../src/redux/workflow/workflowSlice";

describe("Workflow Redux Slice", () => {
  const initialState = {
    workflows: [],
    selectedWorkflow: null,
    saveStatus: "idle",
    loading: false,
    error: null,
  };

  const workflow = {
    _id: "workflow-1",
    name: "Leave Management",
    status: "draft",
  };

  test("should return the initial state", () => {
    expect(workflowReducer(undefined, { type: "unknown" })).toEqual(
      initialState,
    );
  });

  describe("Fetch workflows", () => {
    test("should handle fetch request", () => {
      const state = workflowReducer(initialState, fetchWorkflowsRequest());

      expect(state.loading).toBe(true);
      expect(state.error).toBe(null);
    });

    test("should handle fetch success", () => {
      const state = workflowReducer(
        initialState,
        fetchWorkflowsSuccess([workflow]),
      );

      expect(state.loading).toBe(false);
      expect(state.workflows).toEqual([workflow]);
    });

    test("should handle fetch failure", () => {
      const state = workflowReducer(
        initialState,
        fetchWorkflowsFailure("Unable to fetch workflows"),
      );

      expect(state.loading).toBe(false);
      expect(state.error).toBe("Unable to fetch workflows");
    });
  });

  describe("Create workflow", () => {
    test("should handle create request", () => {
      const state = workflowReducer(initialState, createWorkflowRequest());

      expect(state.loading).toBe(true);
      expect(state.saveStatus).toBe("loading");
      expect(state.error).toBe(null);
    });

    test("should add a workflow after successful creation", () => {
      const state = workflowReducer(
        initialState,
        createWorkflowSuccess(workflow),
      );

      expect(state.loading).toBe(false);
      expect(state.saveStatus).toBe("succeeded");
      expect(state.workflows).toEqual([workflow]);
    });

    test("should handle create failure", () => {
      const state = workflowReducer(
        initialState,
        createWorkflowFailure("Creation failed"),
      );

      expect(state.loading).toBe(false);
      expect(state.saveStatus).toBe("failed");
      expect(state.error).toBe("Creation failed");
    });
  });

  describe("Update workflow", () => {
    test("should update an existing workflow", () => {
      const updatedWorkflow = {
        ...workflow,
        name: "Updated Leave Management",
      };

      const state = workflowReducer(
        {
          ...initialState,
          workflows: [workflow],
          selectedWorkflow: workflow,
        },
        updateWorkflowSuccess(updatedWorkflow),
      );

      expect(state.workflows[0]).toEqual(updatedWorkflow);
      expect(state.selectedWorkflow).toEqual(updatedWorkflow);
      expect(state.saveStatus).toBe("succeeded");
      expect(state.loading).toBe(false);
    });

    test("should handle update when workflow is not in the list", () => {
      const state = workflowReducer(
        initialState,
        updateWorkflowSuccess(workflow),
      );

      expect(state.workflows).toEqual([]);
      expect(state.saveStatus).toBe("succeeded");
    });

    test("should handle update when another workflow is selected", () => {
      const anotherWorkflow = {
        _id: "workflow-2",
        name: "Expense Approval",
      };

      const state = workflowReducer(
        {
          ...initialState,
          selectedWorkflow: anotherWorkflow,
        },
        updateWorkflowSuccess(workflow),
      );

      expect(state.selectedWorkflow).toEqual(anotherWorkflow);
    });

    test("should handle update request and failure", () => {
      const requestState = workflowReducer(
        initialState,
        updateWorkflowRequest(),
      );

      expect(requestState.loading).toBe(true);
      expect(requestState.saveStatus).toBe("loading");

      const failureState = workflowReducer(
        requestState,
        updateWorkflowFailure("Update failed"),
      );

      expect(failureState.loading).toBe(false);
      expect(failureState.saveStatus).toBe("failed");
      expect(failureState.error).toBe("Update failed");
    });
  });

  describe("Delete workflow", () => {
    test("should delete a workflow from the list", () => {
      const state = workflowReducer(
        {
          ...initialState,
          workflows: [workflow],
        },
        deleteWorkflowSuccess("workflow-1"),
      );

      expect(state.workflows).toEqual([]);
      expect(state.loading).toBe(false);
    });

    test("should clear selected workflow when it is deleted", () => {
      const state = workflowReducer(
        {
          ...initialState,
          workflows: [workflow],
          selectedWorkflow: workflow,
        },
        deleteWorkflowSuccess("workflow-1"),
      );

      expect(state.selectedWorkflow).toBe(null);
    });

    test("should preserve another selected workflow", () => {
      const anotherWorkflow = {
        _id: "workflow-2",
        name: "Expense Approval",
      };

      const state = workflowReducer(
        {
          ...initialState,
          selectedWorkflow: anotherWorkflow,
        },
        deleteWorkflowSuccess("workflow-1"),
      );

      expect(state.selectedWorkflow).toEqual(anotherWorkflow);
    });

    test("should handle delete request and failure", () => {
      const requestState = workflowReducer(
        initialState,
        deleteWorkflowRequest(),
      );

      expect(requestState.loading).toBe(true);

      const failureState = workflowReducer(
        requestState,
        deleteWorkflowFailure("Delete failed"),
      );

      expect(failureState.loading).toBe(false);
      expect(failureState.error).toBe("Delete failed");
    });
  });

  describe("Workflow selection", () => {
    test("should select a workflow", () => {
      const state = workflowReducer(
        initialState,
        setSelectedWorkflow(workflow),
      );

      expect(state.selectedWorkflow).toEqual(workflow);
    });
  });

  describe("Error handling", () => {
    test("should clear workflow error", () => {
      const state = workflowReducer(
        {
          ...initialState,
          error: "Something went wrong",
        },
        clearWorkflowError(),
      );

      expect(state.error).toBe(null);
    });
  });

  describe("Fetch workflow by ID", () => {
    test("should handle fetch request", () => {
      const state = workflowReducer(initialState, fetchWorkflowByIdRequest());

      expect(state.loading).toBe(true);
      expect(state.error).toBe(null);
    });

    test("should handle fetch success", () => {
      const state = workflowReducer(
        initialState,
        fetchWorkflowByIdSuccess(workflow),
      );

      expect(state.loading).toBe(false);
      expect(state.selectedWorkflow).toEqual(workflow);
    });

    test("should handle fetch failure", () => {
      const state = workflowReducer(
        initialState,
        fetchWorkflowByIdFailure("Workflow not found"),
      );

      expect(state.loading).toBe(false);
      expect(state.error).toBe("Workflow not found");
    });
  });
});
