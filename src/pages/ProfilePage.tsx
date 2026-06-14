import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-[100dvh] bg-[#faf8f5]">
      <div className="bg-white/80 backdrop-blur-sm border-b border-stone-200/60">
        <div className="mx-auto flex max-w-2xl items-center gap-4 px-4 py-3">
          <button onClick={() => navigate("/chat")}
            className="rounded-xl p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 active:bg-stone-200 transition-all">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <h1 className="text-lg font-bold text-stone-800 tracking-tight">Profile</h1>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-4 py-6 space-y-6">
        <div className="rounded-2xl bg-white p-6 ring-1 ring-stone-200/60 shadow-sm animate-slide-up">
          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:gap-5">
            <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-amber-100 ring-4 ring-amber-50 flex items-center justify-center text-amber-700 font-bold text-3xl">
              {user?.username?.[0]?.toUpperCase() || "?"}
            </div>
            <div className="mt-4 sm:mt-0">
              <h2 className="text-xl font-bold text-stone-800">{user?.username}</h2>
              <p className="text-sm text-stone-500 mt-0.5">Online</p>
              <div className="mt-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/50">
                  👤 User
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
              <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">User ID</p>
              <p className="mt-1 text-xs sm:text-sm font-mono text-stone-600 truncate">{user?.id}</p>
            </div>
            <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
              <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Joined</p>
              <p className="mt-1 text-sm text-stone-600 font-medium">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <button onClick={() => navigate("/chat")}
            className="flex w-full items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-stone-700 ring-1 ring-stone-200/60 shadow-sm hover:bg-stone-50 active:bg-stone-100 transition-all">
            <svg className="h-5 w-5 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
            </svg>
            Back to Rooms
          </button>
          <button onClick={() => navigate("/admin")}
            className="flex w-full items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-stone-700 ring-1 ring-stone-200/60 shadow-sm hover:bg-stone-50 active:bg-stone-100 transition-all">
            <svg className="h-5 w-5 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            Admin Panel
          </button>
          <button onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-red-500 ring-1 ring-red-100 shadow-sm hover:bg-red-50 active:bg-red-100 transition-all">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
