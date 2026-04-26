import { Navigate, Outlet } from "react-router-dom";
import { Loader2 } from "lucide-react";
import useAuthStore from "../store/authStore";

export default function ProtectedRoute() {
  const { isAuthenticated, isHydrated } = useAuthStore();
  if (!isHydrated) return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg">
      <Loader2 size={28} className="text-brand-accent animate-spin" />
    </div>
  );
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}