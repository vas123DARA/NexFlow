import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import App from "../src/App";
import { getDashboardStats } from "../src/services/dashboardService";

jest.mock("../src/services/dashboardService", () => ({
  getDashboardStats: jest.fn(),
}));

describe("NexFlow Application", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    getDashboardStats.mockResolvedValue({
      success: true,
      statistics: {
        totalWorkflows: 12,
        activeWorkflows: 8,
        completedExecutions: 20,
        pendingExecutions: 3,
        failedExecutions: 1,
      },
      recentWorkflows: [],
      recentExecutions: [],
    });
  });

  test("should render the dashboard", async () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Dashboard" }),
    ).toBeInTheDocument();

    expect(await screen.findByText("Total Workflows")).toBeInTheDocument();

    expect(screen.getByText("12")).toBeInTheDocument();
  });

  test("should display application navigation", () => {
    render(<App />);

    expect(
      screen.getByRole("link", { name: /Workflows/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /AI Assistant/i }),
    ).toBeInTheDocument();
  });
});
