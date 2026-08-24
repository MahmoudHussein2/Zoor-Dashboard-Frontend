// src/components/auth/ProtectedRoute.tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext"

export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();

  // While rehydrating localStorage, show nothing (avoids flash)
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-[#C58940] border-t-transparent animate-spin" />
          <p className="text-[14px] text-[#9CA3AF]">Loading Zoor Dashboard…</p>
        </div>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
