import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import AIAssistant from "../src/pages/AIAssistant";
import { generateWorkflow } from "../src/services/aiService";

jest.mock("../src/services/aiService", () => ({
  generateWorkflow: jest.fn(),
}));

function BuilderPage() {
  const location = useLocation();

  return (
    <div>
      <h1>Workflow Builder</h1>
      <p>{location.state?.workflow?.name}</p>
    </div>
  );
}

const renderAssistant = () =>
  render(
    <MemoryRouter initialEntries={["/ai-assistant"]}>
      <Routes>
        <Route path="/ai-assistant" element={<AIAssistant />} />
        <Route path="/workflows/builder" element={<BuilderPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe("AI Assistant Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should render the AI Assistant page", () => {
    renderAssistant();

    expect(
      screen.getByRole("heading", { name: "AI Assistant" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "How can I help you?" }),
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(
        "Example: Create a leave approval workflow...",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Generate Workflow/i }),
    ).toBeInTheDocument();
  });

  test("should display validation error for an empty prompt", async () => {
    renderAssistant();

    fireEvent.click(screen.getByRole("button", { name: /Generate Workflow/i }));

    expect(
      await screen.findByText(
        "Please describe the workflow you want to create.",
      ),
    ).toBeInTheDocument();

    expect(generateWorkflow).not.toHaveBeenCalled();
  });

  test("should populate prompt using Leave Management example", () => {
    renderAssistant();

    fireEvent.click(screen.getByRole("button", { name: "Leave Management" }));

    expect(
      screen.getByPlaceholderText(
        "Example: Create a leave approval workflow...",
      ),
    ).toHaveValue("Create a leave approval workflow");
  });

  test("should populate prompt using Expense Approval example", () => {
    renderAssistant();

    fireEvent.click(screen.getByRole("button", { name: "Expense Approval" }));

    expect(
      screen.getByPlaceholderText(
        "Example: Create a leave approval workflow...",
      ),
    ).toHaveValue("Create an expense approval workflow");
  });

  test("should populate prompt using IT Access Request example", () => {
    renderAssistant();

    fireEvent.click(screen.getByRole("button", { name: "IT Access Request" }));

    expect(
      screen.getByPlaceholderText(
        "Example: Create a leave approval workflow...",
      ),
    ).toHaveValue("Create an IT access request workflow");
  });

  test("should generate workflow and navigate to builder", async () => {
    generateWorkflow.mockResolvedValue({
      success: true,
      workflow: {
        name: "Leave Management Workflow",
      },
    });

    renderAssistant();

    fireEvent.change(
      screen.getByPlaceholderText(
        "Example: Create a leave approval workflow...",
      ),
      {
        target: { value: "Create a leave approval workflow" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: /Generate Workflow/i }));

    expect(
      await screen.findByRole("heading", {
        name: "Workflow Builder",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("Leave Management Workflow")).toBeInTheDocument();

    expect(generateWorkflow).toHaveBeenCalledWith(
      "Create a leave approval workflow",
    );
  });

  test("should display API error message", async () => {
    generateWorkflow.mockRejectedValue({
      response: {
        data: {
          message: "Unsupported workflow description.",
        },
      },
    });

    renderAssistant();

    fireEvent.change(
      screen.getByPlaceholderText(
        "Example: Create a leave approval workflow...",
      ),
      {
        target: { value: "Create an unsupported workflow" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: /Generate Workflow/i }));

    expect(
      await screen.findByText("Unsupported workflow description."),
    ).toBeInTheDocument();
  });

  test("should display fallback error when API error has no message", async () => {
    generateWorkflow.mockRejectedValue(new Error("Network error"));

    renderAssistant();

    fireEvent.change(
      screen.getByPlaceholderText(
        "Example: Create a leave approval workflow...",
      ),
      {
        target: { value: "Create a workflow" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: /Generate Workflow/i }));

    expect(
      await screen.findByText("Unable to generate workflow. Please try again."),
    ).toBeInTheDocument();
  });

  test("should clear previous error when generating again", async () => {
    generateWorkflow
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce({
        success: true,
        workflow: {
          name: "Expense Approval Workflow",
        },
      });

    renderAssistant();

    const promptInput = screen.getByPlaceholderText(
      "Example: Create a leave approval workflow...",
    );

    fireEvent.change(promptInput, {
      target: { value: "Create an expense approval workflow" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Generate Workflow/i }));

    expect(
      await screen.findByText("Unable to generate workflow. Please try again."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Generate Workflow/i }));

    expect(
      await screen.findByRole("heading", {
        name: "Workflow Builder",
      }),
    ).toBeInTheDocument();
  });

  test("should not navigate when API returns unsuccessful result", async () => {
    generateWorkflow.mockResolvedValue({
      success: false,
    });

    renderAssistant();

    fireEvent.change(
      screen.getByPlaceholderText(
        "Example: Create a leave approval workflow...",
      ),
      {
        target: { value: "Unsupported workflow" },
      },
    );

    fireEvent.click(screen.getByRole("button", { name: /Generate Workflow/i }));

    await waitFor(() => {
      expect(generateWorkflow).toHaveBeenCalled();
    });

    expect(
      screen.queryByRole("heading", { name: "Workflow Builder" }),
    ).not.toBeInTheDocument();
  });
});
