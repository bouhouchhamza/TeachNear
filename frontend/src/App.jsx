import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import ClientDashboard from "./pages/ClientDashboard.jsx";
import TechnicianDashboard from "./pages/TechnicianDashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { ClientLayout } from "./layouts/ClientLayout.jsx";
import ClientSites from "./pages/ClientSites.jsx";
import ClientIntervention from "./pages/ClientInterventions.jsx";
function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute allowedRole="client" />}>
          <Route path="/client" element={<ClientLayout />}>
            <Route index element={<ClientDashboard />} />
            <Route path="sites" element={<ClientSites />} />
            <Route path="interventions" element={<ClientIntervention />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute allowedRole="technicien" />}>
          <Route path="/technician" element={<TechnicianDashboard />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
