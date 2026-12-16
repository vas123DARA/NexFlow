import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import WorkflowBuilder from "../src/pages/WorkflowBuilder";
import workflowReducer, {
  createWorkflowRequest,
  updateWorkflowRequest,
  fetchWorkflowByIdRequest,
} from "../src/redux/workflow/workflowSlice";

jest.mock("../src/components/workflow/WorkflowCanvas", () => {
  return function MockWorkflowCanvas({ nodes, onNodeSelect, onConnect }) {
    return (
      <div data-testid="workflow-canvas">
        {nodes.map((node) => (
          <button key={node.id} onClick={() => onNodeSelect(null, node)}>
            Select {node.data.label}
          </button>
        ))}

        <button
          onClick={() =>
            onConnect({
              source: nodes[0]?.id,
              target: nodes[1]?.id,
            })
          }
        >
          Connect Nodes
        </button>
      </div>
    );
  };
});

jest.mock("../src/components/workflow/NodeConfigPanel", () => {
  return function MockNodeConfigPanel({
    selectedNode,
    onChange,
    onClose,
    onDelete,
  }) {
    return (
      <div data-testid="node-config-panel">
        <p>{selectedNode.data.label}</p>

        <button
          onClick={() =>
            onChange({
              ...selectedNode,
              data: {
                ...selectedNode.data,
                label: "Updated Node",
              },
            })
          }
        >
          Update Node
        </button>

        <button onClick={() => onDelete(selectedNode.id)}>Delete Node</button>

        <button onClick={onClose}>Close Panel</button>
      </div>
    );
  };
});

function LocationDisplay() {
  const location = useLocation();

  return <p data-testid="current-path">{location.pathname}</p>;
}

const mockWorkflow = {
  _id: "workflow-1",
  name: "Leave Management",
  description: "Manage employee leave requests",
  status: "active",
  nodes: [
    {
      id: "1",
      type: "trigger",
      position: { x: 250, y: 100 },
      data: {
        label: "Leave Request Submitted",
        event: "Leave request submitted",
      },
    },
    {
      id: "2",
      type: "action",
      position: { x: 250, y: 200 },
      data: {
        label: "Validate Leave Balance",
        operation: "Validate leave balance",
      },
    },
  ],
  edges: [
    {
      id: "e1-2",
      source: "1",
      target: "2",
    },
  ],
};

const createTestStore = (initialState = {}) =>
  configureStore({
    reducer: {
      workflows: workflowReducer,
    },
    preloadedState: {
      workflows: {
        workflows: [],
        selectedWorkflow: null,
        saveStatus: "idle",
        loading: false,
        error: null,
        ...initialState,
      },
    },
  });

const renderBuilder = ({
  initialState = {},
  initialEntry = "/workflows/builder",
  routeState = null,
} = {}) => {
  const store = createTestStore(initialState);

  const result = render(
    <Provider store={store}>
      <MemoryRouter
        initialEntries={[
          {
            pathname: initialEntry,
            state: routeState,
          },
        ]}
      >
        <Routes>
          <Route path="/workflows/builder" element={<WorkflowBuilder />} />
          <Route path="/workflows/builder/:id" element={<WorkflowBuilder />} />
          <Route path="/workflows" element={<h1>Workflows Page</h1>} />
        </Routes>

        <LocationDisplay />
      </MemoryRouter>
    </Provider>,
  );

  return { ...result, store };
};

describe("WorkflowBuilder Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should render builder with default workflow", () => {
    renderBuilder();

    expect(screen.getByLabelText("Workflow name")).toHaveValue(
      "Untitled Workflow",
    );

    expect(screen.getByLabelText("Workflow description")).toHaveValue("");

    expect(screen.getByTestId("workflow-canvas")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Select Workflow Started" }),
    ).toBeInTheDocument();
  });

  test("should update workflow name and description", () => {
    renderBuilder();

    fireEvent.change(screen.getByLabelText("Workflow name"), {
      target: { value: "Expense Approval" },
    });

    fireEvent.change(screen.getByLabelText("Workflow description"), {
      target: { value: "Automate expense approvals" },
    });

    expect(screen.getByLabelText("Workflow name")).toHaveValue(
      "Expense Approval",
    );

    expect(screen.getByLabelText("Workflow description")).toHaveValue(
      "Automate expense approvals",
    );
  });

  test.each(["trigger", "action", "approval", "condition"])(
    "should add a new %s node",
    (type) => {
      renderBuilder();

      fireEvent.click(
        screen.getByRole("button", {
          name: new RegExp(`^${type}$`, "i"),
        }),
      );

      expect(
        screen.getByRole("button", {
          name: `Select New ${type}`,
        }),
      ).toBeInTheDocument();
    },
  );

  test("should open node configuration panel", () => {
    renderBuilder();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Select Workflow Started",
      }),
    );

    expect(screen.getByTestId("node-config-panel")).toBeInTheDocument();
  });

  test("should update selected node", () => {
    renderBuilder();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Select Workflow Started",
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Update Node" }));

    expect(
      screen.getByRole("button", {
        name: "Select Updated Node",
      }),
    ).toBeInTheDocument();
  });

  test("should delete selected node", () => {
    renderBuilder();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Select Workflow Started",
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete Node" }));

    expect(
      screen.queryByRole("button", {
        name: "Select Workflow Started",
      }),
    ).not.toBeInTheDocument();

    expect(screen.queryByTestId("node-config-panel")).not.toBeInTheDocument();
  });

  test("should close node configuration panel", () => {
    renderBuilder();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Select Workflow Started",
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Close Panel" }));

    expect(screen.queryByTestId("node-config-panel")).not.toBeInTheDocument();
  });

  test("should show validation errors when saving an invalid workflow", () => {
    renderBuilder();

    fireEvent.change(screen.getByLabelText("Workflow name"), {
      target: { value: "" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save Workflow" }));

    expect(
      screen.getByText("Please fix the following errors:"),
    ).toBeInTheDocument();
  });

  test("should dispatch create request when saving a valid workflow", () => {
    const { store } = renderBuilder();

    fireEvent.click(screen.getByRole("button", { name: "Save Workflow" }));

    expect(store.getState().workflows.loading).toBe(true);

    expect(store.getState().workflows.saveStatus).toBe("loading");
  });

  test("should display backend error", () => {
    renderBuilder({
      initialState: {
        error: "Unable to save workflow.",
      },
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to save workflow.",
    );
  });

  test("should navigate back to workflows", () => {
    renderBuilder();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Back to workflows",
      }),
    );

    expect(
      screen.getByRole("heading", { name: "Workflows Page" }),
    ).toBeInTheDocument();

    expect(screen.getByTestId("current-path")).toHaveTextContent("/workflows");
  });

  test("should load generated workflow from AI Assistant", () => {
    renderBuilder({
      routeState: {
        workflow: mockWorkflow,
      },
    });

    expect(screen.getByLabelText("Workflow name")).toHaveValue(
      "Leave Management",
    );

    expect(screen.getByLabelText("Workflow description")).toHaveValue(
      "Manage employee leave requests",
    );

    expect(
      screen.getByRole("button", {
        name: "Select Leave Request Submitted",
      }),
    ).toBeInTheDocument();
  });

  test("should request existing workflow when editing", () => {
    const { store } = renderBuilder({
      initialEntry: "/workflows/builder/workflow-1",
    });

    expect(store.getState().workflows.loading).toBe(true);
  });

  test("should populate builder with existing workflow data", async () => {
    renderBuilder({
      initialEntry: "/workflows/builder/workflow-1",
      initialState: {
        selectedWorkflow: mockWorkflow,
      },
    });

    await waitFor(() => {
      expect(screen.getByLabelText("Workflow name")).toHaveValue(
        "Leave Management",
      );
    });

    expect(
      screen.getByRole("button", {
        name: "Select Leave Request Submitted",
      }),
    ).toBeInTheDocument();
  });

  test("should disable save button while saving", () => {
    renderBuilder();

    fireEvent.click(screen.getByRole("button", { name: "Save Workflow" }));

    expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled();
  });

  test("should preserve existing workflow status when editing", () => {
    const { store } = renderBuilder({
      initialEntry: "/workflows/builder/workflow-1",
      initialState: {
        selectedWorkflow: mockWorkflow,
      },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save Workflow" }));

    expect(store.getState().workflows.saveStatus).toBe("loading");
  });
});
