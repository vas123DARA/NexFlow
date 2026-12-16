import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Send, LoaderCircle } from "lucide-react";
import Header from "../components/layout/Header";
import { generateWorkflow } from "../services/aiService";

function AIAssistant() {
  const navigate = useNavigate();

  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please describe the workflow you want to create.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await generateWorkflow(prompt);

      if (result.success) {
        navigate("/workflows/builder", {
          state: { workflow: result.workflow },
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to generate workflow. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <Header
        title="AI Assistant"
        description="Generate workflows using natural language."
      />

      <div className="content-card">
        <div className="ai-assistant-header">
          <Sparkles size={28} />
          <h2>How can I help you?</h2>
          <p>
            Describe a business process and NexFlow will generate a workflow for
            you.
          </p>
        </div>

        <textarea
          className="ai-prompt-input"
          placeholder="Example: Create a leave approval workflow..."
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={5}
        />

        {error && <p className="error-message">{error}</p>}

        <button
          className="primary-button ai-generate-button"
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle size={16} />
              Generating...
            </>
          ) : (
            <>
              <Send size={16} />
              Generate Workflow
            </>
          )}
        </button>

        <div className="ai-examples">
          <p>Try these examples:</p>
          <button onClick={() => setPrompt("Create a leave approval workflow")}>
            Leave Management
          </button>
          <button
            onClick={() => setPrompt("Create an expense approval workflow")}
          >
            Expense Approval
          </button>
          <button
            onClick={() => setPrompt("Create an IT access request workflow")}
          >
            IT Access Request
          </button>
        </div>
      </div>
    </div>
  );
}

export default AIAssistant;
