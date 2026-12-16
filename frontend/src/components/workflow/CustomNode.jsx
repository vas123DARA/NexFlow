import { Handle, Position } from "@xyflow/react";
import { Zap, Settings, ClipboardCheck, GitBranch } from "lucide-react";

const nodeIcons = {
  trigger: Zap,
  action: Settings,
  approval: ClipboardCheck,
  condition: GitBranch,
};

function CustomNode({ data, type, selected }) {
  const Icon = nodeIcons[type] || Settings;

  return (
    <div className={`custom-node ${type} ${selected ? "selected" : ""}`}>
      {type !== "trigger" && <Handle type="target" position={Position.Top} />}

      <div className="custom-node-content">
        <Icon size={18} />

        <div>
          <strong>{data.label || type}</strong>
          <span>{type}</span>
        </div>
      </div>

      {type !== "condition" && (
        <Handle type="source" position={Position.Bottom} />
      )}

      {type === "condition" && (
        <>
          <Handle
            type="source"
            position={Position.Bottom}
            id="yes"
            style={{ left: "30%" }}
          />
          <Handle
            type="source"
            position={Position.Bottom}
            id="no"
            style={{ left: "70%" }}
          />
        </>
      )}
    </div>
  );
}

export default CustomNode;
