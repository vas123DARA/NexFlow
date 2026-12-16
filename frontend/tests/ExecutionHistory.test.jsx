import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import ExecutionHistory from "../src/components/workflow/ExecutionHistory";
import { getWorkflowExecutions } from "../src/services/executionService";

jest.mock("../src/services/executionService", () => ({
  getWorkflowExecutions: jest.fn(),
}));

const mockExecutions = [
  {
    _id: "execution-1",
    status: "completed",
    startedAt: "2026-12-16T10:00:00.000Z",
    logs: [
      {
        _id: "log-1",
        nodeLabel: "Leave Request Submitted",
        status: "completed",
        message: "Leave request received.",
        executedAt: "2026-12-16T10:00:01.000Z",
      },
      {
        _id: "log-2",
        nodeLabel: "Validate Leave Balance",
        status: "completed",
        message: "Leave balance validated.",
        executedAt: "2026-12-16T10:00:02.000Z",
      },
    ],
  },
  {
    _id: "execution-2",
    status: "failed",
    startedAt: "2026-12-16T11:00:00.000Z",
    logs: [
      {
        _id: "log-3",
        nodeLabel: "Manager Approval",
        status: "failed",
        message: "Approval could not be completed.",
        executedAt: "2026-12-16T11:00:01.000Z",
      },
    ],
  },
];

describe("ExecutionHistory", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should display loading state initially", () => {
    getWorkflowExecutions.mockReturnValue(new Promise(() => {}));

    render(<ExecutionHistory workflowId="workflow-1" />);

    expect(
      screen.getByText("Loading execution history..."),
    ).toBeInTheDocument();
  });

  test("should fetch execution history using workflow ID", async () => {
    getWorkflowExecutions.mockResolvedValue({
      executions: mockExecutions,
    });

    render(<ExecutionHistory workflowId="workflow-1" />);

    await waitFor(() => {
      expect(getWorkflowExecutions).toHaveBeenCalledWith("workflow-1");
    });

    expect(
      await screen.findByRole("heading", {
        name: "Execution History",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("completed")).toBeInTheDocument();
    expect(screen.getByText("failed")).toBeInTheDocument();
  });

  test("should display empty state when no executions exist", async () => {
    getWorkflowExecutions.mockResolvedValue({
      executions: [],
    });

    render(<ExecutionHistory workflowId="workflow-1" />);

    expect(
      await screen.findByText("No previous executions found."),
    ).toBeInTheDocument();
  });

  test("should handle missing executions in API response", async () => {
    getWorkflowExecutions.mockResolvedValue({});

    render(<ExecutionHistory workflowId="workflow-1" />);

    expect(
      await screen.findByText("No previous executions found."),
    ).toBeInTheDocument();
  });

  test("should display API error message", async () => {
    getWorkflowExecutions.mockRejectedValue({
      response: {
        data: {
          message: "Failed to retrieve history.",
        },
      },
    });

    render(<ExecutionHistory workflowId="workflow-1" />);

    expect(
      await screen.findByText("Failed to retrieve history."),
    ).toBeInTheDocument();
  });

  test("should display default error when API error has no message", async () => {
    getWorkflowExecutions.mockRejectedValue(new Error("Network error"));

    render(<ExecutionHistory workflowId="workflow-1" />);

    expect(
      await screen.findByText("Unable to load execution history."),
    ).toBeInTheDocument();
  });

  test("should display processed node count", async () => {
    getWorkflowExecutions.mockResolvedValue({
      executions: mockExecutions,
    });

    render(<ExecutionHistory workflowId="workflow-1" />);

    expect(await screen.findByText("2 nodes processed")).toBeInTheDocument();
    expect(screen.getByText("1 nodes processed")).toBeInTheDocument();
  });

  test("should expand execution logs", async () => {
    getWorkflowExecutions.mockResolvedValue({
      executions: mockExecutions,
    });

    render(<ExecutionHistory workflowId="workflow-1" />);

    const toggleButtons = await screen.findAllByRole("button", {
      name: "Toggle execution details",
    });

    fireEvent.click(toggleButtons[0]);

    expect(screen.getByText("Leave Request Submitted")).toBeInTheDocument();

    expect(screen.getByText("Leave request received.")).toBeInTheDocument();

    expect(screen.getByText("Validate Leave Balance")).toBeInTheDocument();
  });

  test("should collapse expanded execution logs", async () => {
    getWorkflowExecutions.mockResolvedValue({
      executions: mockExecutions,
    });

    render(<ExecutionHistory workflowId="workflow-1" />);

    const toggleButtons = await screen.findAllByRole("button", {
      name: "Toggle execution details",
    });

    fireEvent.click(toggleButtons[0]);

    expect(screen.getByText("Leave Request Submitted")).toBeInTheDocument();

    fireEvent.click(toggleButtons[0]);

    expect(
      screen.queryByText("Leave Request Submitted"),
    ).not.toBeInTheDocument();
  });

  test("should show only the selected execution logs", async () => {
    getWorkflowExecutions.mockResolvedValue({
      executions: mockExecutions,
    });

    render(<ExecutionHistory workflowId="workflow-1" />);

    const toggleButtons = await screen.findAllByRole("button", {
      name: "Toggle execution details",
    });

    fireEvent.click(toggleButtons[0]);

    expect(screen.getByText("Leave Request Submitted")).toBeInTheDocument();

    fireEvent.click(toggleButtons[1]);

    expect(
      screen.queryByText("Leave Request Submitted"),
    ).not.toBeInTheDocument();

    expect(screen.getByText("Manager Approval")).toBeInTheDocument();
  });

  test("should not fetch history when workflow ID is missing", () => {
    render(<ExecutionHistory workflowId={null} />);

    expect(getWorkflowExecutions).not.toHaveBeenCalled();
    expect(
      screen.getByText("Loading execution history..."),
    ).toBeInTheDocument();
  });

  test("should refetch history when workflow ID changes", async () => {
    getWorkflowExecutions.mockResolvedValue({
      executions: [],
    });

    const { rerender } = render(<ExecutionHistory workflowId="workflow-1" />);

    await waitFor(() => {
      expect(getWorkflowExecutions).toHaveBeenCalledWith("workflow-1");
    });

    rerender(<ExecutionHistory workflowId="workflow-2" />);

    await waitFor(() => {
      expect(getWorkflowExecutions).toHaveBeenCalledWith("workflow-2");
    });

    expect(getWorkflowExecutions).toHaveBeenCalledTimes(2);
  });
});
