import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
export default function ProtectedRoute({ allowedRole }) {
    const { isAuthenticated, user} = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== allowedRole) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet/>
}
