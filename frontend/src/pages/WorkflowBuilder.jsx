import { useState, useCallback, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Plus, Save, ArrowLeft } from "lucide-react";

import Header from "../components/layout/Header";
import WorkflowCanvas from "../components/workflow/WorkflowCanvas";
import NodeConfigPanel from "../components/workflow/NodeConfigPanel";
import { validateWorkflow } from "../utils/workflowValidation";

import {
  createWorkflowRequest,
  fetchWorkflowByIdRequest,
  updateWorkflowRequest,
} from "../redux/workflow/workflowSlice";

import { addEdge, applyNodeChanges, applyEdgeChanges } from "@xyflow/react";

function WorkflowBuilder() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const generatedWorkflow = location.state?.workflow;
  const loadedWorkflowId = useRef(null);

  const [name, setName] = useState(
    generatedWorkflow?.name || "Untitled Workflow",
  );

  const [description, setDescription] = useState(
    generatedWorkflow?.description || "",
  );
  const [validationErrors, setValidationErrors] = useState([]);

  const [nodes, setNodes] = useState(
    generatedWorkflow?.nodes || [
      {
        id: "1",
        type: "trigger",
        position: { x: 250, y: 100 },
        data: {
          label: "Workflow Started",
          event: "Leave request submitted",
        },
      },
    ],
  );

  const [edges, setEdges] = useState(generatedWorkflow?.edges || []);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const selectedWorkflow = useSelector(
    (state) => state.workflows.selectedWorkflow,
  );

  const saveStatus = useSelector((state) => state.workflows.saveStatus);

  const error = useSelector((state) => state.workflows.error);

  // Handle save success or failure
  useEffect(() => {
    if (isSaving && saveStatus === "succeeded") {
      setIsSaving(false);
      navigate("/workflows");
    }

    if (isSaving && saveStatus === "failed") {
      setIsSaving(false);
    }
  }, [isSaving, saveStatus, navigate]);

  // Fetch existing workflow when editing
  useEffect(() => {
    if (id) {
      dispatch(fetchWorkflowByIdRequest(id));
    }
  }, [id, dispatch]);

  // Populate builder with saved workflow data
  useEffect(() => {
    if (id && selectedWorkflow?._id === id && loadedWorkflowId.current !== id) {
      loadedWorkflowId.current = id;

      setName(selectedWorkflow.name || "");
      setDescription(selectedWorkflow.description || "");
      setNodes(selectedWorkflow.nodes || []);
      setEdges(selectedWorkflow.edges || []);
    }
  }, [id, selectedWorkflow]);
  // Load generated workflow from AI Assistant
  useEffect(() => {
    if (!id && generatedWorkflow) {
      setName(generatedWorkflow.name);
      setDescription(generatedWorkflow.description || "");
      setNodes(generatedWorkflow.nodes || []);
      setEdges(generatedWorkflow.edges || []);
    }
  }, [id, generatedWorkflow]);

  useEffect(() => {
    if (validationErrors.length > 0) {
      const errors = validateWorkflow({
        name,
        nodes,
        edges,
      });

      setValidationErrors(errors);
    }
  }, [name, nodes, edges]);

  const handleNodesChange = useCallback((changes) => {
    setNodes((currentNodes) => applyNodeChanges(changes, currentNodes));
  }, []);

  const handleEdgesChange = useCallback((changes) => {
    setEdges((currentEdges) => applyEdgeChanges(changes, currentEdges));
  }, []);

  const handleConnect = useCallback((connection) => {
    setEdges((currentEdges) => addEdge(connection, currentEdges));
  }, []);

  const handleAddNode = (type) => {
    const newNode = {
      id: crypto.randomUUID(),
      type,
      position: {
        x: 250,
        y: 250 + nodes.length * 50,
      },
      data: {
        label: `New ${type}`,
      },
    };

    setNodes((currentNodes) => [...currentNodes, newNode]);
  };

  const handleNodeUpdate = (updatedNode) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === updatedNode.id ? updatedNode : node,
      ),
    );

    setSelectedNode(updatedNode);
  };

  const handleDeleteNode = (nodeId) => {
    setNodes((currentNodes) =>
      currentNodes.filter((node) => node.id !== nodeId),
    );

    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId,
      ),
    );

    setSelectedNode(null);
  };
  // Save new or existing workflow
  const handleSaveWorkflow = () => {
    const errors = validateWorkflow({
      name,
      nodes,
      edges,
    });

    setValidationErrors(errors);

    if (errors.length > 0) {
      return;
    }

    const workflowData = {
      name: name.trim(),
      description,
      status: selectedWorkflow?.status || "draft",
      nodes,
      edges,
    };

    setIsSaving(true);

    if (id) {
      dispatch(
        updateWorkflowRequest({
          id,
          workflowData,
        }),
      );
    } else {
      dispatch(createWorkflowRequest(workflowData));
    }
  };
  return (
    <>
      <Header />

      <main className="page-content">
        <div className="builder-header">
          <button
            className="icon-button"
            onClick={() => navigate("/workflows")}
            aria-label="Back to workflows"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="builder-details">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-label="Workflow name"
            />

            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add workflow description"
              aria-label="Workflow description"
            />
          </div>

          <button
            className="primary-button"
            onClick={handleSaveWorkflow}
            disabled={isSaving}
          >
            <Save size={18} />
            {isSaving ? "Saving..." : "Save Workflow"}
          </button>
        </div>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <div className="builder-toolbar">
          <span>Add Node:</span>

          {["trigger", "action", "approval", "condition"].map((type) => (
            <button
              key={type}
              className="secondary-button"
              onClick={() => handleAddNode(type)}
            >
              <Plus size={15} />
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>

        {validationErrors.length > 0 && (
          <div className="validation-errors">
            <h4>Please fix the following errors:</h4>

            <ul>
              {validationErrors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="builder-layout">
          <WorkflowCanvas
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
            onConnect={handleConnect}
            onNodeSelect={(_, node) => setSelectedNode(node)}
            onPaneClick={() => setSelectedNode(null)}
          />

          {selectedNode && (
            <NodeConfigPanel
              selectedNode={selectedNode}
              onChange={handleNodeUpdate}
              onClose={() => setSelectedNode(null)}
              onDelete={handleDeleteNode}
            />
          )}
        </div>
      </main>
    </>
  );
}

export default WorkflowBuilder;
