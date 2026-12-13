import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";

const Login = lazy(() => import("./pages/Login.jsx"));
const Forbidden = lazy(() => import("./pages/Forbidden.jsx"));
const ClientDashboard = lazy(() => import("./pages/ClientDashboard.jsx"));
const TechnicianDashboard = lazy(() => import("./pages/TechnicianDashboard.jsx"));
const ClientSites = lazy(() => import("./pages/ClientSites.jsx"));
const ClientInterventions = lazy(() => import("./pages/ClientInterventions.jsx"));
const ClientStatistics = lazy(() => import("./pages/ClientStatistics.jsx"));

const ClientLayout = lazy(() =>
  import("./layouts/ClientLayout.jsx").then((module) => ({
    default: module.ClientLayout,
  }))
);

function App() {
  return (
    <Suspense fallback={<p className="page-loading">Loading page...</p>}>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/403" element={<Forbidden />} />

        <Route element={<ProtectedRoute allowedRole="client" />}>
          <Route path="/client" element={<ClientLayout />}>
            <Route index element={<ClientDashboard />} />
            <Route path="sites" element={<ClientSites />} />
            <Route path="interventions" element={<ClientInterventions />} />
            <Route path="statistics" element={<ClientStatistics />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRole="technicien" />}>
          <Route path="/technician" element={<TechnicianDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
