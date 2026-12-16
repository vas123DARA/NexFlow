import { X, Trash2 } from "lucide-react";

function NodeConfigPanel({ selectedNode, onChange, onClose, onDelete }) {
  if (!selectedNode) return null;

  const { type, data } = selectedNode;

  const handleChange = (field, value) => {
    onChange({
      ...selectedNode,
      data: {
        ...data,
        [field]: value,
      },
    });
  };

  return (
    <div className="node-config-panel">
      <div className="node-config-header">
        <div>
          <h3>Configure Node</h3>
          <p>{type.charAt(0).toUpperCase() + type.slice(1)}</p>
        </div>

        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close configuration"
        >
          <X size={18} />
        </button>
      </div>

      <div className="node-config-body">
        <label>Node Label</label>

        <input
          type="text"
          value={data.label || ""}
          onChange={(event) => handleChange("label", event.target.value)}
        />

        {type === "trigger" && (
          <>
            <label>Trigger Event</label>

            <select
              value={data.event || "Leave request submitted"}
              onChange={(event) => handleChange("event", event.target.value)}
            >
              <option value="Leave request submitted">
                Leave Request Submitted
              </option>
              <option value="Expense submitted">Expense Submitted</option>
              <option value="IT access requested">IT Access Requested</option>
            </select>
          </>
        )}

        {type === "action" && (
          <>
            <label>Operation</label>

            <select
              value={data.operation || "Send notification"}
              onChange={(event) =>
                handleChange("operation", event.target.value)
              }
            >
              <option value="Send notification">Send Notification</option>
              <option value="Send email">Send Email</option>
              <option value="Update record">Update Record</option>
            </select>
          </>
        )}

        {type === "approval" && (
          <>
            <label>Approver Role</label>

            <select
              value={data.role || "Manager"}
              onChange={(event) => handleChange("role", event.target.value)}
            >
              <option value="Manager">Manager</option>
              <option value="HR">HR</option>
              <option value="Admin">Admin</option>
            </select>
          </>
        )}

        {type === "condition" && (
          <>
            <label>Condition Field</label>

            <input
              type="text"
              value={data.field || "Leave balance"}
              onChange={(event) => handleChange("field", event.target.value)}
            />

            <label>Operator</label>

            <select
              value={data.operator || "Greater than"}
              onChange={(event) => handleChange("operator", event.target.value)}
            >
              <option value="Greater than">Greater than</option>
              <option value="Less than">Less than</option>
              <option value="Equals">Equals</option>
            </select>

            <label>Value</label>

            <input
              type="text"
              value={data.value || "0"}
              onChange={(event) => handleChange("value", event.target.value)}
            />
          </>
        )}

        <button
          className="delete-node-button"
          onClick={() => onDelete(selectedNode.id)}
        >
          <Trash2 size={16} />
          Delete Node
        </button>
      </div>
    </div>
  );
}

export default NodeConfigPanel;
