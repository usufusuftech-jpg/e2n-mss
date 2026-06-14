import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

const ADMIN_IDS = new Set<string>([]); // Add admin user IDs here

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-[#faf8f5]">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-amber-200 border-t-amber-500" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (!ADMIN_IDS.has(user.id)) return <Navigate to="/chat" replace />;
  return <>{children}</>;
}
