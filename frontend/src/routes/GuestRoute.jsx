import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

function getRoleDestination(role) {
  if (role === "admin") {
    return "/admin";
  }
  if (role === "owner") {
    return "/owner/rooms";
  }
  return "/dashboard";
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas text-ink-muted text-sm">
        Checking session...
      </div>
    );
  }

  if (user) {
    return <Navigate to={getRoleDestination(user.role)} replace />;
  }

  return children || <Outlet />;
}

export default GuestRoute;
