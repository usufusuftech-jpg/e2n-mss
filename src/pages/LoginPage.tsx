import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const [username, setUsername] = useState("");
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-[#faf8f5]">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-amber-200 border-t-amber-500" />
      </div>
    );
  }

  if (user) return <Navigate to="/chat" replace />;

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = username.trim();
    if (name.length < 2) {
      setError("Username must be at least 2 characters");
      return;
    }
    setJoining(true);
    setError(null);
    try {
      await login(name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to join. Try again.");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="flex h-[100dvh] items-center justify-center bg-[#faf8f5] p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-4 animate-slide-up">
          <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-200/50 p-[1px]">
            <div className="flex h-full w-full items-center justify-center rounded-2xl bg-white/90">
              <svg className="h-9 w-9 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-stone-800">Join Messenger</h1>
            <p className="mt-2 text-sm text-stone-500">Pick a username and start chatting instantly</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200/60 animate-slide-up">
          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600 flex items-start gap-2">
              <svg className="h-4 w-4 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-semibold text-stone-700 mb-1.5">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. johndoe"
                autoFocus
                maxLength={30}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-none transition-all focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-50 placeholder:text-stone-300"
              />
            </div>
            <button
              type="submit"
              disabled={joining || username.trim().length < 2}
              className="w-full rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-amber-200/50 transition-all hover:bg-amber-600 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              {joining ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-white" />
                  Joining…
                </span>
              ) : (
                "Join Chat"
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-[11px] text-stone-400">
            No password needed. Rooms auto-delete after 24 hours.
          </p>
        </div>
      </div>
    </div>
  );
}
