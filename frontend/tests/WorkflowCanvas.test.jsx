import { describe, test, expect, jest } from "@jest/globals";
import { render, screen, fireEvent } from "@testing-library/react";

import WorkflowCanvas from "../src/components/workflow/WorkflowCanvas";

jest.mock("@xyflow/react", () => ({
  ReactFlow: ({
    children,
    nodes,
    edges,
    nodeTypes,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeClick,
    onPaneClick,
    fitView,
  }) => (
    <div
      data-testid="react-flow"
      data-node-count={nodes.length}
      data-edge-count={edges.length}
      data-node-types={Object.keys(nodeTypes).join(",")}
      data-fit-view={String(fitView)}
    >
      <button
        onClick={() => onNodesChange([{ type: "position", id: "node-1" }])}
      >
        Change Nodes
      </button>

      <button onClick={() => onEdgesChange([{ type: "remove", id: "edge-1" }])}>
        Change Edges
      </button>

      <button onClick={() => onConnect({ source: "node-1", target: "node-2" })}>
        Connect Nodes
      </button>

      <button onClick={() => onNodeClick({}, nodes[0])}>Select Node</button>

      <button onClick={onPaneClick}>Click Pane</button>

      {children}
    </div>
  ),
  Background: ({ variant, gap, size }) => (
    <div
      data-testid="background"
      data-variant={variant}
      data-gap={gap}
      data-size={size}
    />
  ),
  BackgroundVariant: {
    Dots: "dots",
  },
  Controls: () => <div data-testid="controls" />,
  MiniMap: () => <div data-testid="minimap" />,
}));

const mockNodes = [
  {
    id: "node-1",
    type: "trigger",
    position: { x: 100, y: 100 },
    data: { label: "Workflow Started" },
  },
  {
    id: "node-2",
    type: "action",
    position: { x: 300, y: 100 },
    data: { label: "Send Notification" },
  },
];

const mockEdges = [
  {
    id: "edge-1",
    source: "node-1",
    target: "node-2",
  },
];

const renderCanvas = () => {
  const onNodesChange = jest.fn();
  const onEdgesChange = jest.fn();
  const onConnect = jest.fn();
  const onNodeSelect = jest.fn();
  const onPaneClick = jest.fn();

  const result = render(
    <WorkflowCanvas
      nodes={mockNodes}
      edges={mockEdges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onNodeSelect={onNodeSelect}
      onPaneClick={onPaneClick}
    />,
  );

  return {
    ...result,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeSelect,
    onPaneClick,
  };
};

describe("WorkflowCanvas", () => {
  test("should render React Flow canvas", () => {
    renderCanvas();

    expect(screen.getByTestId("react-flow")).toBeInTheDocument();
    expect(document.querySelector(".workflow-canvas")).toBeInTheDocument();
  });

  test("should pass nodes and edges to React Flow", () => {
    renderCanvas();

    const flow = screen.getByTestId("react-flow");

    expect(flow).toHaveAttribute("data-node-count", "2");
    expect(flow).toHaveAttribute("data-edge-count", "1");
  });

  test("should register all supported node types", () => {
    renderCanvas();

    expect(screen.getByTestId("react-flow")).toHaveAttribute(
      "data-node-types",
      "trigger,action,approval,condition",
    );
  });

  test("should enable fitView", () => {
    renderCanvas();

    expect(screen.getByTestId("react-flow")).toHaveAttribute(
      "data-fit-view",
      "true",
    );
  });

  test("should render background, controls and minimap", () => {
    renderCanvas();

    expect(screen.getByTestId("background")).toHaveAttribute(
      "data-variant",
      "dots",
    );
    expect(screen.getByTestId("background")).toHaveAttribute("data-gap", "20");
    expect(screen.getByTestId("background")).toHaveAttribute("data-size", "1");

    expect(screen.getByTestId("controls")).toBeInTheDocument();
    expect(screen.getByTestId("minimap")).toBeInTheDocument();
  });

  test("should call onNodesChange when nodes change", () => {
    const { onNodesChange } = renderCanvas();

    fireEvent.click(screen.getByRole("button", { name: "Change Nodes" }));

    expect(onNodesChange).toHaveBeenCalledWith([
      { type: "position", id: "node-1" },
    ]);
  });

  test("should call onEdgesChange when edges change", () => {
    const { onEdgesChange } = renderCanvas();

    fireEvent.click(screen.getByRole("button", { name: "Change Edges" }));

    expect(onEdgesChange).toHaveBeenCalledWith([
      { type: "remove", id: "edge-1" },
    ]);
  });

  test("should call onConnect when nodes are connected", () => {
    const { onConnect } = renderCanvas();

    fireEvent.click(screen.getByRole("button", { name: "Connect Nodes" }));

    expect(onConnect).toHaveBeenCalledWith({
      source: "node-1",
      target: "node-2",
    });
  });

  test("should call onNodeSelect when a node is clicked", () => {
    const { onNodeSelect } = renderCanvas();

    fireEvent.click(screen.getByRole("button", { name: "Select Node" }));

    expect(onNodeSelect).toHaveBeenCalledWith({}, mockNodes[0]);
  });

  test("should call onPaneClick when the canvas pane is clicked", () => {
    const { onPaneClick } = renderCanvas();

    fireEvent.click(screen.getByRole("button", { name: "Click Pane" }));

    expect(onPaneClick).toHaveBeenCalledTimes(1);
  });
});
