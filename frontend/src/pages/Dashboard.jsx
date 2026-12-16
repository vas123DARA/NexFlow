import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Workflow,
  PlayCircle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from "lucide-react";

import Header from "../components/layout/Header";
import { getDashboardStats } from "../services/dashboardService";

function Dashboard() {
  const navigate = useNavigate();

  const [statistics, setStatistics] = useState({
    totalWorkflows: 0,
    activeWorkflows: 0,
    completedExecutions: 0,
    pendingExecutions: 0,
  });

  const [recentWorkflows, setRecentWorkflows] = useState([]);
  const [recentExecutions, setRecentExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDashboardStats();

        setStatistics(response.statistics);
        setRecentWorkflows(response.recentWorkflows);
        setRecentExecutions(response.recentExecutions);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    {
      title: "Total Workflows",
      value: statistics.totalWorkflows,
      icon: Workflow,
    },
    {
      title: "Active Workflows",
      value: statistics.activeWorkflows,
      icon: PlayCircle,
    },
    {
      title: "Completed Executions",
      value: statistics.completedExecutions,
      icon: CheckCircle2,
    },
    {
      title: "Pending Executions",
      value: statistics.pendingExecutions,
      icon: Clock,
    },
  ];

  return (
    <div className="page-container">
      <Header
        title="Dashboard"
        subtitle="Overview of your workflow automation activity"
      />

      {loading ? (
        <p>Loading dashboard...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : (
        <>
          <div className="stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="stat-card" key={stat.title}>
                  <div className="stat-card-content">
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                  </div>
                  <Icon size={24} />
                </div>
              );
            })}
          </div>

          {/* Recent Workflows */}
          <div className="content-card dashboard-workflows-card">
            <div className="section-header">
              <div>
                <h2>Recent Workflows</h2>
                <p>Your recently created workflows</p>
              </div>

              <button
                className="view-all-button"
                onClick={() => navigate("/workflows")}
              >
                View All <ArrowUpRight size={16} />
              </button>
            </div>

            {recentWorkflows.length === 0 ? (
              <p>No workflows created yet.</p>
            ) : (
              <div className="workflow-list">
                {recentWorkflows.map((workflow) => (
                  <div
                    className="workflow-row dashboard-workflow-row clickable-row"
                    key={workflow._id}
                    onClick={() =>
                      navigate(`/workflows/builder/${workflow._id}`)
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        navigate(`/workflows/builder/${workflow._id}`);
                      }
                    }}
                  >
                    <div>
                      <h3>{workflow.name}</h3>
                      <p>{workflow.description}</p>
                      <small>
                        Created:{" "}
                        {new Date(workflow.createdAt).toLocaleDateString()}
                      </small>
                    </div>

                    <span className={`status-badge ${workflow.status}`}>
                      {workflow.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Executions */}
          <div className="content-card dashboard-executions-card">
            <div className="section-header">
              <div>
                <h2>Recent Executions</h2>
                <p>Latest workflow execution activity</p>
              </div>
            </div>

            {recentExecutions.length === 0 ? (
              <p>No executions available yet.</p>
            ) : (
              <div className="workflow-list">
                {recentExecutions.map((execution) => (
                  <div
                    className="workflow-row dashboard-execution-row clickable-row"
                    key={execution._id}
                    onClick={() => {
                      if (execution.workflow?._id) {
                        navigate(
                          `/workflows/builder/${execution.workflow._id}`,
                        );
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && execution.workflow?._id) {
                        navigate(
                          `/workflows/builder/${execution.workflow._id}`,
                        );
                      }
                    }}
                  >
                    <div>
                      <h3>{execution.workflow?.name || "Deleted Workflow"}</h3>
                      <p>
                        Executed:{" "}
                        {new Date(execution.startedAt).toLocaleString()}
                      </p>
                      <small>
                        {execution.logs?.length || 0} nodes processed
                      </small>
                    </div>

                    <span className={`status-badge ${execution.status}`}>
                      {execution.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
