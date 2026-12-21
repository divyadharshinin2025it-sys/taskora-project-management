import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  MessageCircle,
  HelpCircle,
  Settings,
  LogOut,
  Layers,
  X,
} from "lucide-react";
import { supabase } from "../../supabase";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard, path: "/" },
  { name: "Projects", icon: FolderKanban, path: "/projects" },
  { name: "My tasks", icon: CheckSquare, path: "/tasks" },
  { name: "Team", icon: Users, path: "/team" },
  { name: "Messages", icon: MessageCircle, path: "/messages" },
];

const Sidebar = ({ isOpen, onNavigate, user }) => {
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");
  const displayName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Workspace member";
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    setLogoutError("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setLogoutError(error.message);
        return;
      }
      onNavigate?.();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Unable to sign out:", error);
      setLogoutError(
        error instanceof Error ? error.message : "Unable to sign out."
      );
    }
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={onNavigate}
        />
      )}
      <aside className={`sidebar${isOpen ? " sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark"><Layers size={21} strokeWidth={2.3} /></div>
          <div>
            <strong>Taskora</strong>
            <span>Thoughtful work, together.</span>
          </div>
          <button
            type="button"
            className="icon-button sidebar-close"
            onClick={onNavigate}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-monogram">T</div>
          <div className="workspace-copy">
            <span>WORKSPACE</span>
            <strong>My workspace</strong>
          </div>
          <span className="workspace-caret">⌄</span>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <span className="nav-caption">WORKSPACE</span>
          {menuItems.map(({ name, icon: Icon, path }) => (
            <NavLink
              to={path}
              key={path}
              end={path === "/"}
              onClick={onNavigate}
              className={({ isActive }) =>
                `nav-link${isActive ? " nav-link-active" : ""}`
              }
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{name}</span>
              {path === "/tasks" && <span className="nav-hint">MY DAY</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="nav-caption">PREFERENCES</span>
          <NavLink
            to="/settings"
            onClick={onNavigate}
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link-active" : ""}`
            }
          >
            <Settings size={18} strokeWidth={1.9} />
            <span>Settings</span>
          </NavLink>
          <NavLink
            to="/help"
            onClick={onNavigate}
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link-active" : ""}`
            }
          >
            <HelpCircle size={18} strokeWidth={1.9} />
            <span>Help & support</span>
          </NavLink>

          <div className="sidebar-account">
            <div className="user-avatar">{initial}</div>
            <div className="account-copy">
              <strong>{displayName}</strong>
              <span>{user?.email || "Signed-in member"}</span>
            </div>
            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={17} />
            </button>
          </div>
          {logoutError && <p className="inline-error">{logoutError}</p>}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
