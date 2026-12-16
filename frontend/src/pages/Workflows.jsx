import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Trash2, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Header from "../components/layout/Header";

import {
  fetchWorkflowsRequest,
  createWorkflowRequest,
  deleteWorkflowRequest,
} from "../redux/workflow/workflowSlice";

import { runWorkflow } from "../services/executionService";
import ExecutionHistory from "../components/workflow/ExecutionHistory";

function Workflows() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { workflows, loading, error } = useSelector((state) => state.workflows);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [runningId, setRunningId] = useState(null);
  const [executionMessage, setExecutionMessage] = useState("");
  const [expandedHistory, setExpandedHistory] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  useEffect(() => {
    dispatch(fetchWorkflowsRequest());
  }, [dispatch]);

  const handleCreateWorkflow = (event) => {
    event.preventDefault();

    if (!name.trim()) return;

    dispatch(
      createWorkflowRequest({
        name: name.trim(),
        description: description.trim(),
        status: "draft",
        nodes: [],
        edges: [],
      }),
    );

    setName("");
    setDescription("");
    setShowForm(false);
  };

  const handleDeleteWorkflow = (id) => {
    if (window.confirm("Are you sure you want to delete this workflow?")) {
      dispatch(deleteWorkflowRequest(id));
    }
  };

  const handleRunWorkflow = async (workflowId) => {
    try {
      setRunningId(workflowId);
      setExecutionMessage("");

      const result = await runWorkflow(workflowId);

      if (result.success) {
        setExecutionMessage(result.message);
      }
    } catch (err) {
      setExecutionMessage(
        err.response?.data?.message || "Workflow execution failed.",
      );
    } finally {
      setRunningId(null);
    }
  };

  const filteredWorkflows = workflows
    .filter((workflow) =>
      workflow.name.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .filter((workflow) =>
      statusFilter === "all" ? true : workflow.status === statusFilter,
    )
    .sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);

      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

  return (
    <>
      <Header />

      <main className="page-content">
        <div className="page-header">
          <div>
            <h1>Workflows</h1>
            <p>Manage your automated workflows.</p>
          </div>

          <button
            className="primary-button"
            onClick={() => navigate("/workflows/builder")}
          >
            <Plus size={18} />
            Create Workflow
          </button>
        </div>

        {showForm && (
          <form className="workflow-form" onSubmit={handleCreateWorkflow}>
            <h2>Create New Workflow</h2>

            <input
              type="text"
              placeholder="Workflow name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />

            <textarea
              placeholder="Workflow description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows="3"
            />

            <button type="submit" className="primary-button">
              Save Workflow
            </button>
          </form>
        )}

        {executionMessage && (
          <div className="execution-message" role="status">
            <strong>Workflow Execution Result</strong>
            <p>{executionMessage}</p>
          </div>
        )}

        {loading && <p>Loading workflows...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && workflows.length > 0 && (
          <div className="workflow-filters">
            <input
              type="text"
              placeholder="Search workflows..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        )}

        {!loading && !error && workflows.length === 0 && (
          <p>No workflows found. Create your first workflow.</p>
        )}

        {!loading && !error && filteredWorkflows.length > 0 && (
          <div className="workflow-list">
            {filteredWorkflows.map((workflow) => (
              <div className="workflow-card" key={workflow._id}>
                <div className="workflow-card-content">
                  <div className="workflow-card-details">
                    <h3>{workflow.name}</h3>

                    <p>{workflow.description || "No description available"}</p>

                    <span className="status-badge">{workflow.status}</span>
                  </div>

                  <div className="workflow-card-actions">
                    <button
                      className="secondary-button"
                      onClick={() => handleRunWorkflow(workflow._id)}
                      disabled={runningId !== null}
                    >
                      <Play size={16} />
                      {runningId === workflow._id ? "Running..." : "Run"}
                    </button>

                    <button
                      className="secondary-button"
                      onClick={() =>
                        navigate(`/workflows/builder/${workflow._id}`)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="secondary-button"
                      onClick={() =>
                        setExpandedHistory(
                          expandedHistory === workflow._id
                            ? null
                            : workflow._id,
                        )
                      }
                    >
                      {expandedHistory === workflow._id
                        ? "Hide History"
                        : "History"}
                    </button>

                    <button
                      className="icon-button delete-workflow-button"
                      onClick={() => handleDeleteWorkflow(workflow._id)}
                      aria-label={`Delete ${workflow.name}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {expandedHistory === workflow._id && (
                  <ExecutionHistory workflowId={workflow._id} />
                )}
              </div>
            ))}
          </div>
        )}

        {!loading &&
          !error &&
          workflows.length > 0 &&
          filteredWorkflows.length === 0 && (
            <p>No workflows match your search or selected filter.</p>
          )}
      </main>
    </>
  );
}

export default Workflows;
