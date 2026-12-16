import { NavLink } from "react-router-dom";
import { LayoutDashboard, Workflow, Bot, Zap } from "lucide-react";

function Sidebar() {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "Workflows",
      path: "/workflows",
      icon: Workflow,
    },
    {
      name: "AI Assistant",
      path: "/assistant",
      icon: Bot,
    },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Zap size={22} />
        </div>

        <span>NexFlow</span>
      </div>

      <div className="sidebar-label">WORKSPACE</div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <span className="status-dot"></span>
        <span>AI Automation Platform</span>
      </div>
    </aside>
  );
}

export default Sidebar;
