import { describe, test, expect, jest } from "@jest/globals";
import { render, screen, fireEvent } from "@testing-library/react";

import NodeConfigPanel from "../src/components/workflow/NodeConfigPanel";

const createNode = (type, data = {}) => ({
  id: "node-1",
  type,
  position: { x: 250, y: 100 },
  data: {
    label: "Test Node",
    ...data,
  },
});

const renderPanel = (type, data = {}) => {
  const onChange = jest.fn();
  const onClose = jest.fn();
  const onDelete = jest.fn();

  const selectedNode = createNode(type, data);

  const result = render(
    <NodeConfigPanel
      selectedNode={selectedNode}
      onChange={onChange}
      onClose={onClose}
      onDelete={onDelete}
    />,
  );

  return {
    ...result,
    selectedNode,
    onChange,
    onClose,
    onDelete,
  };
};

describe("NodeConfigPanel", () => {
  test("should not render when no node is selected", () => {
    const { container } = render(
      <NodeConfigPanel
        selectedNode={null}
        onChange={jest.fn()}
        onClose={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(container.firstChild).toBeNull();
  });

  test("should render node configuration panel", () => {
    renderPanel("trigger");

    expect(
      screen.getByRole("heading", { name: "Configure Node" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Trigger")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Test Node")).toBeInTheDocument();
  });

  test("should update node label", () => {
    const { onChange, selectedNode } = renderPanel("trigger");

    fireEvent.change(screen.getByDisplayValue("Test Node"), {
      target: { value: "Updated Trigger" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...selectedNode,
      data: {
        ...selectedNode.data,
        label: "Updated Trigger",
      },
    });
  });

  test("should display and update trigger event", () => {
    const { onChange, selectedNode } = renderPanel("trigger");

    const eventSelect = screen.getByRole("combobox");

    expect(eventSelect).toHaveValue("Leave request submitted");

    fireEvent.change(eventSelect, {
      target: { value: "Expense submitted" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...selectedNode,
      data: {
        ...selectedNode.data,
        event: "Expense submitted",
      },
    });
  });

  test("should display and update action operation", () => {
    const { onChange, selectedNode } = renderPanel("action");

    const operationSelect = screen.getByRole("combobox");

    expect(operationSelect).toHaveValue("Send notification");

    fireEvent.change(operationSelect, {
      target: { value: "Send email" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...selectedNode,
      data: {
        ...selectedNode.data,
        operation: "Send email",
      },
    });
  });

  test("should display and update approval role", () => {
    const { onChange, selectedNode } = renderPanel("approval");

    const roleSelect = screen.getByRole("combobox");

    expect(roleSelect).toHaveValue("Manager");

    fireEvent.change(roleSelect, {
      target: { value: "HR" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...selectedNode,
      data: {
        ...selectedNode.data,
        role: "HR",
      },
    });
  });

  test("should display and update condition field", () => {
    const { onChange, selectedNode } = renderPanel("condition");

    const fieldInput = screen.getByDisplayValue("Leave balance");

    fireEvent.change(fieldInput, {
      target: { value: "Expense amount" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...selectedNode,
      data: {
        ...selectedNode.data,
        field: "Expense amount",
      },
    });
  });

  test("should display and update condition operator", () => {
    const { onChange, selectedNode } = renderPanel("condition");

    const operatorSelect = screen.getByRole("combobox");

    expect(operatorSelect).toHaveValue("Greater than");

    fireEvent.change(operatorSelect, {
      target: { value: "Less than" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...selectedNode,
      data: {
        ...selectedNode.data,
        operator: "Less than",
      },
    });
  });

  test("should display and update condition value", () => {
    const { onChange, selectedNode } = renderPanel("condition");

    fireEvent.change(screen.getByDisplayValue("0"), {
      target: { value: "100" },
    });

    expect(onChange).toHaveBeenCalledWith({
      ...selectedNode,
      data: {
        ...selectedNode.data,
        value: "100",
      },
    });
  });

  test("should use default configuration values", () => {
    renderPanel("condition");

    expect(screen.getByDisplayValue("Leave balance")).toBeInTheDocument();
    expect(screen.getByDisplayValue("0")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveValue("Greater than");
  });

  test("should close configuration panel", () => {
    const { onClose } = renderPanel("trigger");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Close configuration",
      }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("should delete selected node", () => {
    const { onDelete, selectedNode } = renderPanel("action");

    fireEvent.click(screen.getByRole("button", { name: "Delete Node" }));

    expect(onDelete).toHaveBeenCalledWith(selectedNode.id);
  });
});
