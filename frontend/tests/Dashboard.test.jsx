import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import Dashboard from "../src/pages/Dashboard";
import { getDashboardStats } from "../src/services/dashboardService";

jest.mock("../src/services/dashboardService", () => ({
  getDashboardStats: jest.fn(),
}));

function LocationDisplay() {
  const location = useLocation();

  return <p data-testid="current-path">{location.pathname}</p>;
}

function WorkflowBuilderPage() {
  return <h1>Workflow Builder</h1>;
}

const mockDashboardData = {
  success: true,
  statistics: {
    totalWorkflows: 12,
    activeWorkflows: 8,
    completedExecutions: 20,
    pendingExecutions: 3,
  },
  recentWorkflows: [
    {
      _id: "workflow-1",
      name: "Leave Management",
      description: "Manage employee leave requests",
      status: "active",
      createdAt: "2026-12-15T10:00:00.000Z",
    },
  ],
  recentExecutions: [
    {
      _id: "execution-1",
      workflow: {
        _id: "workflow-1",
        name: "Leave Management",
      },
      status: "completed",
      startedAt: "2026-12-15T11:00:00.000Z",
      logs: [{ nodeId: "1" }, { nodeId: "2" }],
    },
  ],
};

const renderDashboard = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/workflows" element={<h1>Workflows Page</h1>} />
        <Route
          path="/workflows/builder/:id"
          element={<WorkflowBuilderPage />}
        />
      </Routes>
      <LocationDisplay />
    </MemoryRouter>,
  );

describe("Dashboard Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should display loading state while fetching dashboard data", async () => {
    let resolveRequest;

    getDashboardStats.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const { unmount } = renderDashboard();

    expect(screen.getByText("Loading dashboard...")).toBeInTheDocument();

    unmount();

    await act(async () => {
      resolveRequest(mockDashboardData);
    });
  });

  test("should display dashboard statistics and recent activity", async () => {
    getDashboardStats.mockResolvedValue(mockDashboardData);

    renderDashboard();

    expect(await screen.findByText("Total Workflows")).toBeInTheDocument();

    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();

    expect(screen.getByText("Recent Workflows")).toBeInTheDocument();
    expect(screen.getByText("Recent Executions")).toBeInTheDocument();
    expect(screen.getAllByText("Leave Management")).toHaveLength(2);
    expect(screen.getByText("2 nodes processed")).toBeInTheDocument();
  });

  test("should display empty states when there are no workflows or executions", async () => {
    getDashboardStats.mockResolvedValue({
      ...mockDashboardData,
      recentWorkflows: [],
      recentExecutions: [],
    });

    renderDashboard();

    expect(
      await screen.findByText("No workflows created yet."),
    ).toBeInTheDocument();

    expect(
      screen.getByText("No executions available yet."),
    ).toBeInTheDocument();
  });

  test("should navigate to workflows when View All is clicked", async () => {
    getDashboardStats.mockResolvedValue(mockDashboardData);

    renderDashboard();

    fireEvent.click(await screen.findByRole("button", { name: /View All/i }));

    expect(
      screen.getByRole("heading", { name: "Workflows Page" }),
    ).toBeInTheDocument();
  });

  test("should navigate to workflow builder when a workflow row is clicked", async () => {
    getDashboardStats.mockResolvedValue(mockDashboardData);

    renderDashboard();

    const workflowDescription = await screen.findByText(
      "Manage employee leave requests",
    );

    fireEvent.click(workflowDescription.closest('[role="button"]'));

    expect(
      screen.getByRole("heading", { name: "Workflow Builder" }),
    ).toBeInTheDocument();

    expect(screen.getByTestId("current-path")).toHaveTextContent(
      "/workflows/builder/workflow-1",
    );
  });

  test("should navigate to workflow builder using Enter key", async () => {
    getDashboardStats.mockResolvedValue(mockDashboardData);

    renderDashboard();

    const workflowDescription = await screen.findByText(
      "Manage employee leave requests",
    );

    fireEvent.keyDown(workflowDescription.closest('[role="button"]'), {
      key: "Enter",
    });

    expect(
      screen.getByRole("heading", { name: "Workflow Builder" }),
    ).toBeInTheDocument();
  });

  test("should navigate to workflow builder when an execution row is clicked", async () => {
    getDashboardStats.mockResolvedValue(mockDashboardData);

    renderDashboard();

    const executionDetails = await screen.findByText("2 nodes processed");

    fireEvent.click(executionDetails.closest('[role="button"]'));

    expect(
      screen.getByRole("heading", { name: "Workflow Builder" }),
    ).toBeInTheDocument();
  });

  test("should navigate to workflow builder using Enter on an execution row", async () => {
    getDashboardStats.mockResolvedValue(mockDashboardData);

    renderDashboard();

    const executionDetails = await screen.findByText("2 nodes processed");

    fireEvent.keyDown(executionDetails.closest('[role="button"]'), {
      key: "Enter",
    });

    expect(
      screen.getByRole("heading", { name: "Workflow Builder" }),
    ).toBeInTheDocument();
  });

  test("should display Deleted Workflow when the workflow reference is missing", async () => {
    getDashboardStats.mockResolvedValue({
      ...mockDashboardData,
      recentExecutions: [
        {
          _id: "execution-2",
          workflow: null,
          status: "failed",
          startedAt: "2026-12-15T11:00:00.000Z",
          logs: [],
        },
      ],
    });

    renderDashboard();

    expect(await screen.findByText("Deleted Workflow")).toBeInTheDocument();

    expect(screen.getByText("0 nodes processed")).toBeInTheDocument();
  });

  test("should not navigate when execution has no workflow reference", async () => {
    getDashboardStats.mockResolvedValue({
      ...mockDashboardData,
      recentExecutions: [
        {
          _id: "execution-2",
          workflow: null,
          status: "failed",
          startedAt: "2026-12-15T11:00:00.000Z",
          logs: [],
        },
      ],
    });

    renderDashboard();

    const deletedWorkflow = await screen.findByText("Deleted Workflow");

    fireEvent.click(deletedWorkflow.closest('[role="button"]'));

    expect(screen.getByTestId("current-path")).toHaveTextContent("/");
  });

  test("should display API error message", async () => {
    getDashboardStats.mockRejectedValue({
      response: {
        data: {
          message: "Dashboard service unavailable.",
        },
      },
    });

    renderDashboard();

    expect(
      await screen.findByText("Dashboard service unavailable."),
    ).toBeInTheDocument();
  });

  test("should display fallback error message", async () => {
    getDashboardStats.mockRejectedValue(new Error("Network error"));

    renderDashboard();

    expect(
      await screen.findByText("Unable to load dashboard data."),
    ).toBeInTheDocument();
  });
});
