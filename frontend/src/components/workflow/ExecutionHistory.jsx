import { useEffect, useState } from "react";
import {
  Clock,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { getWorkflowExecutions } from "../../services/executionService";

function ExecutionHistory({ workflowId }) {
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getWorkflowExecutions(workflowId);
        setExecutions(result.executions || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load execution history.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (workflowId) {
      fetchHistory();
    }
  }, [workflowId]);

  if (loading) return <p>Loading execution history...</p>;

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  return (
    <div className="execution-history">
      <h3>
        <Clock size={18} />
        Execution History
      </h3>

      {executions.length === 0 ? (
        <p>No previous executions found.</p>
      ) : (
        executions.map((execution) => (
          <div className="execution-history-item" key={execution._id}>
            <div className="execution-history-header">
              <div>
                {execution.status === "completed" ? (
                  <CheckCircle size={18} color="green" />
                ) : (
                  <XCircle size={18} color="red" />
                )}

                <strong>{execution.status}</strong>
                <p>{new Date(execution.startedAt).toLocaleString()}</p>
                <small>{execution.logs.length} nodes processed</small>
              </div>

              <button
                className="icon-button"
                onClick={() =>
                  setExpandedId(
                    expandedId === execution._id ? null : execution._id,
                  )
                }
                aria-label="Toggle execution details"
              >
                {expandedId === execution._id ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
              </button>
            </div>

            {expandedId === execution._id && (
              <div className="execution-logs">
                {execution.logs.map((log) => (
                  <div className="execution-log-item" key={log._id}>
                    <strong>{log.nodeLabel}</strong>
                    <span>{log.status}</span>
                    <p>{log.message}</p>
                    <small>{new Date(log.executedAt).toLocaleString()}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default ExecutionHistory;
