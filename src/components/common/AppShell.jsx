import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { supabase } from "../../supabase";

const AppShell = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        console.error("Unable to load current user:", error.message);
        return;
      }
      setUser(data.user);
    }).catch((error) => {
      if (active) {
        console.error("Unable to load current user:", error);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onNavigate={() => setSidebarOpen(false)}
        user={user}
      />
      <div className="app-main">
        <Header
          user={user}
          onMenuClick={() => setSidebarOpen((open) => !open)}
        />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};

export default AppShell;
