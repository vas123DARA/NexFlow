import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import Workflows from "../src/pages/Workflows";
import workflowReducer, {
  fetchWorkflowsRequest,
  fetchWorkflowsSuccess,
  createWorkflowRequest,
  deleteWorkflowRequest,
} from "../src/redux/workflow/workflowSlice";

import { runWorkflow } from "../src/services/executionService";

jest.mock("../src/services/executionService", () => ({
  runWorkflow: jest.fn(),
}));

jest.mock("../src/components/workflow/ExecutionHistory", () => {
  return function MockExecutionHistory({ workflowId }) {
    return (
      <div data-testid="execution-history">
        Execution history for {workflowId}
      </div>
    );
  };
});

function LocationDisplay() {
  const location = useLocation();

  return <p data-testid="current-path">{location.pathname}</p>;
}

const mockWorkflows = [
  {
    _id: "workflow-1",
    name: "Leave Management",
    description: "Manage employee leave requests",
    status: "active",
    createdAt: "2026-12-15T10:00:00.000Z",
    nodes: [],
    edges: [],
  },
  {
    _id: "workflow-2",
    name: "Expense Approval",
    description: "Automate expense approvals",
    status: "draft",
    createdAt: "2026-12-14T10:00:00.000Z",
    nodes: [],
    edges: [],
  },
  {
    _id: "workflow-3",
    name: "IT Access Request",
    description: "Manage IT access requests",
    status: "inactive",
    createdAt: "2026-12-13T10:00:00.000Z",
    nodes: [],
    edges: [],
  },
];

const createTestStore = (
  initialState = {},
  { autoFetch = true, fetchResponse = mockWorkflows } = {},
) => {
  const testMiddleware = (storeAPI) => (next) => (action) => {
    if (fetchWorkflowsRequest.match(action)) {
      // Keep the preloaded state unchanged for loading/error tests.
      if (!autoFetch) {
        return action;
      }

      const result = next(action);

      storeAPI.dispatch(fetchWorkflowsSuccess(fetchResponse));

      return result;
    }

    return next(action);
  };

  return configureStore({
    reducer: {
      workflows: workflowReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(testMiddleware),
    preloadedState: {
      workflows: {
        workflows: mockWorkflows,
        selectedWorkflow: null,
        saveStatus: "idle",
        loading: false,
        error: null,
        ...initialState,
      },
    },
  });
};

const renderWorkflows = (initialState = {}, options = {}) => {
  const store = createTestStore(initialState, options);

  const result = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/workflows"]}>
        <Routes>
          <Route path="/workflows" element={<Workflows />} />
          <Route
            path="/workflows/builder"
            element={<h1>Create Workflow Builder</h1>}
          />
          <Route
            path="/workflows/builder/:id"
            element={<h1>Edit Workflow Builder</h1>}
          />
        </Routes>
        <LocationDisplay />
      </MemoryRouter>
    </Provider>,
  );

  return { ...result, store };
};

describe("Workflows Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should fetch workflows on page load", () => {
    const { store } = renderWorkflows();

    expect(store.getState().workflows.loading).toBe(false);
    expect(store.getState().workflows.workflows).toEqual(mockWorkflows);
  });

  test("should display loading state", () => {
    renderWorkflows(
      {
        workflows: [],
        loading: true,
      },
      {
        autoFetch: false,
      },
    );

    expect(screen.getByText("Loading workflows...")).toBeInTheDocument();
  });
  test("should display API error", () => {
    renderWorkflows(
      {
        workflows: [],
        error: "Unable to retrieve workflows.",
      },
      {
        autoFetch: false,
      },
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to retrieve workflows.",
    );
  });

  test("should display empty state when no workflows exist", () => {
    renderWorkflows(
      {},
      {
        fetchResponse: [],
      },
    );

    expect(
      screen.getByText("No workflows found. Create your first workflow."),
    ).toBeInTheDocument();
  });

  test("should display all workflows", () => {
    renderWorkflows();

    expect(screen.getByText("Leave Management")).toBeInTheDocument();
    expect(screen.getByText("Expense Approval")).toBeInTheDocument();
    expect(screen.getByText("IT Access Request")).toBeInTheDocument();

    expect(
      screen.getByText("Manage employee leave requests"),
    ).toBeInTheDocument();
  });

  test("should display fallback description when description is empty", () => {
    renderWorkflows(
      {},
      {
        fetchResponse: [
          {
            ...mockWorkflows[0],
            description: "",
          },
        ],
      },
    );

    expect(screen.getByText("No description available")).toBeInTheDocument();
  });

  test("should navigate to create workflow builder", () => {
    renderWorkflows();

    fireEvent.click(screen.getByRole("button", { name: /Create Workflow/i }));

    expect(
      screen.getByRole("heading", {
        name: "Create Workflow Builder",
      }),
    ).toBeInTheDocument();

    expect(screen.getByTestId("current-path")).toHaveTextContent(
      "/workflows/builder",
    );
  });

  test("should navigate to edit workflow builder", () => {
    renderWorkflows();

    fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]);

    expect(
      screen.getByRole("heading", {
        name: "Edit Workflow Builder",
      }),
    ).toBeInTheDocument();

    expect(screen.getByTestId("current-path")).toHaveTextContent(
      "/workflows/builder/workflow-1",
    );
  });

  test("should filter workflows using search", () => {
    renderWorkflows();

    fireEvent.change(screen.getByPlaceholderText("Search workflows..."), {
      target: { value: "Expense" },
    });

    expect(screen.getByText("Expense Approval")).toBeInTheDocument();
    expect(screen.queryByText("Leave Management")).not.toBeInTheDocument();
    expect(screen.queryByText("IT Access Request")).not.toBeInTheDocument();
  });

  test("should display no-match message when search has no results", () => {
    renderWorkflows();

    fireEvent.change(screen.getByPlaceholderText("Search workflows..."), {
      target: { value: "Unknown Workflow" },
    });

    expect(
      screen.getByText("No workflows match your search or selected filter."),
    ).toBeInTheDocument();
  });

  test("should filter workflows by status", () => {
    renderWorkflows();

    fireEvent.change(screen.getByDisplayValue("All Statuses"), {
      target: { value: "active" },
    });

    expect(screen.getByText("Leave Management")).toBeInTheDocument();
    expect(screen.queryByText("Expense Approval")).not.toBeInTheDocument();
    expect(screen.queryByText("IT Access Request")).not.toBeInTheDocument();
  });

  test("should sort workflows by oldest first", () => {
    renderWorkflows();

    fireEvent.change(screen.getByDisplayValue("Newest First"), {
      target: { value: "oldest" },
    });

    const workflowNames = screen
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);

    expect(workflowNames).toEqual([
      "IT Access Request",
      "Expense Approval",
      "Leave Management",
    ]);
  });

  test("should run a workflow successfully", async () => {
    runWorkflow.mockResolvedValue({
      success: true,
      message: "Workflow executed successfully.",
    });

    renderWorkflows();

    fireEvent.click(screen.getAllByRole("button", { name: "Run" })[0]);

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Workflow executed successfully.",
    );

    expect(runWorkflow).toHaveBeenCalledWith("workflow-1");
  });

  test("should display API error when workflow execution fails", async () => {
    runWorkflow.mockRejectedValue({
      response: {
        data: {
          message: "Workflow could not be executed.",
        },
      },
    });

    renderWorkflows();

    fireEvent.click(screen.getAllByRole("button", { name: "Run" })[0]);

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Workflow could not be executed.",
    );
  });

  test("should display fallback error when execution fails without API message", async () => {
    runWorkflow.mockRejectedValue(new Error("Network error"));

    renderWorkflows();

    fireEvent.click(screen.getAllByRole("button", { name: "Run" })[0]);

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Workflow execution failed.",
    );
  });

  test("should expand and collapse execution history", () => {
    renderWorkflows();

    fireEvent.click(screen.getAllByRole("button", { name: "History" })[0]);

    expect(screen.getByTestId("execution-history")).toHaveTextContent(
      "Execution history for workflow-1",
    );

    fireEvent.click(screen.getByRole("button", { name: "Hide History" }));

    expect(screen.queryByTestId("execution-history")).not.toBeInTheDocument();
  });

  test("should dispatch delete request when confirmation is accepted", () => {
    const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(true);
    const { store } = renderWorkflows();

    fireEvent.click(
      screen.getByRole("button", { name: "Delete Leave Management" }),
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      "Are you sure you want to delete this workflow?",
    );

    expect(store.getState().workflows.loading).toBe(true);

    confirmSpy.mockRestore();
  });

  test("should not dispatch delete request when confirmation is cancelled", () => {
    const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(false);
    const { store } = renderWorkflows();

    fireEvent.click(
      screen.getByRole("button", { name: "Delete Leave Management" }),
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      "Are you sure you want to delete this workflow?",
    );

    expect(store.getState().workflows.loading).toBe(false);

    confirmSpy.mockRestore();
  });
});
