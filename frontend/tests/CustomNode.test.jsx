import { describe, test, expect } from "@jest/globals";
import { render, screen } from "@testing-library/react";

import CustomNode from "../src/components/workflow/CustomNode";

jest.mock("@xyflow/react", () => ({
  Handle: ({ type, position, id, style }) => (
    <div
      data-testid="handle"
      data-type={type}
      data-position={position}
      data-handleid={id || type}
      style={style}
    />
  ),
  Position: {
    Top: "top",
    Bottom: "bottom",
  },
}));

describe("CustomNode", () => {
  test("should render trigger node with output handle only", () => {
    const { container } = render(
      <CustomNode
        type="trigger"
        data={{ label: "Leave Request Submitted" }}
        selected={false}
      />,
    );

    expect(screen.getByText("Leave Request Submitted")).toBeInTheDocument();
    expect(
      screen.getByText("trigger", { selector: "span" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".custom-node.trigger")).toBeInTheDocument();

    const handles = screen.getAllByTestId("handle");

    expect(handles).toHaveLength(1);
    expect(handles[0]).toHaveAttribute("data-type", "source");
    expect(handles[0]).toHaveAttribute("data-position", "bottom");
  });

  test("should render action node with input and output handles", () => {
    const { container } = render(
      <CustomNode
        type="action"
        data={{ label: "Send Notification" }}
        selected={false}
      />,
    );

    expect(screen.getByText("Send Notification")).toBeInTheDocument();
    expect(
      screen.getByText("action", { selector: "span" }),
    ).toBeInTheDocument();

    expect(
      container.querySelector('[data-handleid="target"]'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-handleid="source"]'),
    ).toBeInTheDocument();
  });

  test("should render approval node with input and output handles", () => {
    const { container } = render(
      <CustomNode
        type="approval"
        data={{ label: "Manager Approval" }}
        selected={false}
      />,
    );

    expect(screen.getByText("Manager Approval")).toBeInTheDocument();
    expect(
      screen.getByText("approval", { selector: "span" }),
    ).toBeInTheDocument();

    expect(
      container.querySelector('[data-handleid="target"]'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-handleid="source"]'),
    ).toBeInTheDocument();
  });

  test("should render condition node with input and two output handles", () => {
    const { container } = render(
      <CustomNode
        type="condition"
        data={{ label: "Leave Balance Check" }}
        selected={false}
      />,
    );

    expect(screen.getByText("Leave Balance Check")).toBeInTheDocument();
    expect(
      screen.getByText("condition", { selector: "span" }),
    ).toBeInTheDocument();

    expect(
      container.querySelector('[data-handleid="target"]'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-handleid="yes"]'),
    ).toBeInTheDocument();
    expect(container.querySelector('[data-handleid="no"]')).toBeInTheDocument();
    expect(container.querySelector('[data-handleid="source"]')).toBeNull();
  });

  test("should apply selected class when node is selected", () => {
    const { container } = render(
      <CustomNode
        type="action"
        data={{ label: "Selected Action" }}
        selected={true}
      />,
    );

    expect(
      container.querySelector(".custom-node.action.selected"),
    ).toBeInTheDocument();
  });

  test("should not apply selected class when node is not selected", () => {
    const { container } = render(
      <CustomNode
        type="action"
        data={{ label: "Normal Action" }}
        selected={false}
      />,
    );

    expect(container.querySelector(".custom-node.action.selected")).toBeNull();
  });

  test("should use node type as fallback label", () => {
    render(<CustomNode type="trigger" data={{}} selected={false} />);

    expect(
      screen.getByText("trigger", { selector: "strong" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("trigger", { selector: "span" }),
    ).toBeInTheDocument();
  });

  test("should use Settings icon for unknown node types", () => {
    const { container } = render(
      <CustomNode
        type="unknown"
        data={{ label: "Unknown Node" }}
        selected={false}
      />,
    );

    expect(screen.getByText("Unknown Node")).toBeInTheDocument();
    expect(container.querySelector(".custom-node.unknown")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
