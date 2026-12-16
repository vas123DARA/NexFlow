import { Bell, Search, UserRound } from "lucide-react";

function Header({ title, description }) {
  return (
    <header className="header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <div className="header-actions">
        <button className="icon-button" aria-label="Search">
          <Search size={19} />
        </button>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
        </button>

        <div className="user-avatar" aria-label="User profile">
          <UserRound size={19} />
        </div>
      </div>
    </header>
  );
}

export default Header;
