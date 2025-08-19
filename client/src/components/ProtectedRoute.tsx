import { useStore } from "@/store/useStore";
import { Navigate, Outlet } from "react-router-dom";

export function ProtectedRoute() {
  const { token } = useStore();

  if (!token) {
    return <Navigate to="/login" />;
  }

  return <Outlet />;
}

export function AuthRoute() {
  const { token } = useStore();

  if (token) {
    return <Navigate to="/" />;
  }

  return <Outlet />;
}
