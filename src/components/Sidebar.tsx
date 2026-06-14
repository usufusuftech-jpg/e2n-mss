import { cn } from "../utils/cn";
import type { ApiRoom } from "../types";

interface Props {
  rooms: ApiRoom[];
  selectedRoom: ApiRoom | null;
  onSelectRoom: (room: ApiRoom) => void;
  onCreateRoom: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  currentUserId: string;
}

export default function Sidebar({
  rooms, selectedRoom, onSelectRoom, onCreateRoom,
  searchQuery, onSearchChange, mobileOpen, onMobileClose, currentUserId,
}: Props) {
  const filtered = rooms.filter((r) => {
    if (!searchQuery) return true;
    return r.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    if (d.toDateString() === now.toDate()) {
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-stone-900/30 backdrop-blur-sm lg:hidden" onClick={onMobileClose} />
      )}

      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] bg-white border-r border-stone-200/60 flex flex-col transition-transform duration-300 ease-out lg:relative lg:z-0 lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header */}
        <div className="flex-shrink-0 border-b border-stone-100 px-4 py-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-800 tracking-tight">Rooms</h2>
            <div className="flex gap-1">
              <button
                onClick={() => { onCreateRoom(); onMobileClose(); }}
                className="rounded-xl p-2 text-stone-400 hover:text-amber-600 hover:bg-amber-50 active:bg-amber-100 transition-all"
                title="Create room"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>
              <button
                onClick={onMobileClose}
                className="rounded-xl p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 active:bg-stone-200 transition-all lg:hidden"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search rooms"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 pl-9 pr-3 py-2.5 text-sm outline-none transition-all focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-50 placeholder:text-stone-300"
            />
          </div>
        </div>

        {/* Room list */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <svg className="mb-3 h-12 w-12 text-stone-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <p className="text-sm text-stone-400">
                {rooms.length === 0 ? "No rooms yet" : "No matching rooms"}
              </p>
              <p className="text-xs text-stone-300 mt-1">
                {rooms.length === 0 ? "Create one to get started" : "Try a different search"}
              </p>
            </div>
          )}
          {filtered.map((room) => {
            const isSelected = selectedRoom?.id === room.id;
            const isMember = room.members?.includes(currentUserId);
            return (
              <button
                key={room.id}
                onClick={() => onSelectRoom(room)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                  isSelected
                    ? "bg-amber-50 border-r-2 border-amber-500"
                    : "hover:bg-stone-50 active:bg-stone-100"
                )}
              >
                <div className="h-12 w-12 flex-shrink-0 rounded-full bg-amber-100 ring-2 ring-white flex items-center justify-center text-amber-700 font-bold text-lg">
                  {room.name[0]?.toUpperCase() || "#"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className={cn(
                      "truncate text-sm font-semibold",
                      isSelected ? "text-amber-800" : "text-stone-800"
                    )}>
                      {room.name}
                    </p>
                    <span className="flex-shrink-0 text-[10px] text-stone-400 font-medium">
                      {formatTime(room.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-stone-400">
                      {room.members?.length || 0} member{(room.members?.length || 0) !== 1 ? "s" : ""}
                    </span>
                    {!isMember && (
                      <span className="text-[10px] rounded-full bg-amber-100 px-2 py-0.5 text-amber-700 font-semibold">
                        Join to chat
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
