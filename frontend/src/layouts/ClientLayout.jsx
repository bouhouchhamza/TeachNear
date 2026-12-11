import { Link, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
export const ClientLayout = () => {
  const { user, logout } = useAuth();
  return (
    <div className="client-layout">
      {/* Sidebar */}
      <aside className="client-sidebar">
        <div className="client-brand">
          <strong>TeachNear</strong>
        </div>

        <nav>
          <ul>
            <li>
              <Link to="/client">Overview</Link>
            </li>

            <li>
              <Link to="/client/sites">My Sites</Link>
            </li>

            <li>
              <Link to="/client/interventions">Interventions</Link>
            </li>

            <li>
              <Link to="/client/statistics">Statistics</Link>
            </li>
          </ul>
        </nav>
        <div className="sidebar-footer">
          <p>{user?.name}</p>

          <button type="button" onClick={logout}>Logout</button>
        </div>
      </aside>

      {/* Main Content */}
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
