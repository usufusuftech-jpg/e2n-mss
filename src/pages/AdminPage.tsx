import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getStats } from "../lib/api";

interface Stats {
  users: number;
  rooms: number;
  totalMessages: number;
  uptime: number;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getStats();
      setStats(data);
    } catch {
      setError("Failed to fetch stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  if (loading) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-[#faf8f5]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-amber-200 border-t-amber-500" />
          <p className="text-sm text-stone-400">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#faf8f5]">
      <div className="bg-white/80 backdrop-blur-sm border-b border-stone-200/60 sticky top-0 z-10">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/chat")}
              className="rounded-xl p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 active:bg-stone-200 transition-all">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <h1 className="text-lg font-bold text-stone-800 tracking-tight">Admin Panel</h1>
          </div>
          <button onClick={fetchStats}
            className="rounded-xl px-4 py-2 text-sm font-medium text-stone-500 hover:text-stone-700 hover:bg-stone-100 active:bg-stone-200 transition-all">
            Refresh
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">{error}</div>
        )}

        {/* Stats cards */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-200/60 shadow-sm">
              <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Users</p>
              <p className="mt-2 text-3xl font-bold text-stone-800">{stats.users}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-200/60 shadow-sm">
              <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Active Rooms</p>
              <p className="mt-2 text-3xl font-bold text-stone-800">{stats.rooms}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-200/60 shadow-sm">
              <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Messages</p>
              <p className="mt-2 text-3xl font-bold text-stone-800">{stats.totalMessages}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-200/60 shadow-sm">
              <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Uptime</p>
              <p className="mt-2 text-3xl font-bold text-stone-800">
                {Math.floor(stats.uptime / 60)}m
              </p>
            </div>
          </div>
        )}

        {/* Info */}
        <div className="rounded-2xl bg-white p-6 ring-1 ring-stone-200/60 shadow-sm">
          <h3 className="text-sm font-bold text-stone-800 mb-4">System Info</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-500">Storage</span>
              <span className="font-medium text-stone-700">In-Memory (JSON)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Room TTL</span>
              <span className="font-medium text-stone-700">24 hours</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Backend</span>
              <span className="font-medium text-stone-700">Vercel Serverless Functions</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Real-time</span>
              <span className="font-medium text-stone-700">Polling (3s interval)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Auth</span>
              <span className="font-medium text-stone-700">Username-only (token-based)</span>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-stone-400">
          Note: Stats reset when the serverless function cold-starts.
        </p>
      </div>
    </div>
  );
}
