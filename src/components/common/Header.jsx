import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  Plus,
  Menu,
  ArrowUpRight,
} from "lucide-react";

const pageDetails = {
  "/": ["Good morning", "A clear view of what’s moving across your workspace."],
  "/projects": ["Projects", "Plan, track, and move your work forward."],
  "/new-project": ["New project", "Give your next idea a thoughtful start."],
  "/tasks": ["My tasks", "Your priorities, all in one calm place."],
  "/team": ["Team", "The people making good work happen."],
  "/messages": ["Messages", "Keep the conversation moving."],
  "/settings": ["Settings", "Make Taskora work the way you do."],
  "/help": ["Help & support", "Find an answer or share feedback."],
};

const Header = ({ user, onMenuClick }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [title, subtitle] = pageDetails[pathname] || pageDetails["/"];
  const displayName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Member";

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    if (!query) {
      setSearchError("Enter a project name to search.");
      return;
    }
    setSearchError("");
    navigate(`/projects?search=${encodeURIComponent(query)}`);
    setSearch("");
    setSearchOpen(false);
  };

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <button
          type="button"
          className="icon-button mobile-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <div>
          <span className="topbar-kicker">TASKORA / WORKSPACE</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <form className={`global-search${searchOpen ? " search-open" : ""}`} onSubmit={handleSearch}>
          <Search size={17} />
          <button type="button" className="mobile-search-toggle" onClick={() => setSearchOpen(true)} aria-label="Open project search">
            <Search size={17} />
          </button>
          <input
            aria-label="Search projects"
            type="search"
            placeholder="Search projects"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setSearchError("");
            }}
          />
          <button type="submit" className="search-submit" aria-label="Submit search">
            <ArrowUpRight size={15} />
          </button>
          {searchError && <span className="search-error">{searchError}</span>}
        </form>

        <div className="notification-wrap">
          <button
            type="button"
            className={`icon-button notification-button${noticeOpen ? " is-active" : ""}`}
            onClick={() => setNoticeOpen((open) => !open)}
            aria-label="Notifications"
            aria-expanded={noticeOpen}
          >
            <Bell size={18} />
          </button>
          {noticeOpen && (
            <div className="notification-popover">
              <strong>Notifications</strong>
              <p>Notifications are not connected to a data source yet.</p>
            </div>
          )}
        </div>

        <button
          type="button"
          className="button button-primary topbar-create"
          onClick={() => navigate("/new-project")}
        >
          <Plus size={17} />
          <span>New project</span>
        </button>

        <div className="topbar-user" title={user?.email || displayName}>
          <div className="user-avatar user-avatar-small">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="topbar-user-copy">
            <strong>{displayName}</strong>
            <span>Workspace member</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
