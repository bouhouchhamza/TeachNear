import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const navigationItems = [
  { label: "Overview", path: "/client", end: true },
  { label: "My Sites", path: "/client/sites" },
  { label: "Interventions", path: "/client/interventions" },
  { label: "Statistics", path: "/client/statistics" },
];

export const ClientLayout = () => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="client-layout">
      <button
        type="button"
        className="client-menu-toggle"
        aria-label={isSidebarOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isSidebarOpen}
        onClick={() => setIsSidebarOpen((previous) => !previous)}
      >
        {isSidebarOpen ? "✕" : "☰"}
      </button>

      {isSidebarOpen && (
        <button
          type="button"
          className="client-sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`client-sidebar ${isSidebarOpen ? "is-open" : ""}`}
      >
        <div className="client-brand">
          <strong>TeachNear</strong>
        </div>

        <nav aria-label="Client navigation">
          <ul>
            {navigationItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.end}
                  onClick={closeSidebar}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <p>{user?.name || "Client"}</p>

          <button type="button" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>

      <div className="client-main">
        <header className="client-header">
          <h1>Client Dashboard</h1>
        </header>

        <main className="client-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
