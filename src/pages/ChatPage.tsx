import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";
import CreateRoomModal from "../components/CreateRoomModal";
import { useAuth } from "../lib/auth";
import { listRooms, createRoom, joinRoom, getRoom } from "../lib/api";
import { usePolling } from "../lib/usePolling";
import type { ApiRoom } from "../types";

export default function ChatPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<ApiRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ApiRoom | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isMobileChatActive = !!selectedRoom;

  // Fetch rooms initially
  useEffect(() => {
    listRooms().then((d) => setRooms(d.rooms)).catch(() => {});
  }, []);

  // Poll for room list updates every 3 seconds
  usePolling(async () => {
    const data = await listRooms();
    setRooms(data.rooms);
    // Refresh selected room details
    if (selectedRoom) {
      try {
        const r = await getRoom(selectedRoom.id);
        setSelectedRoom(r.room);
      } catch {
        setSelectedRoom(null);
      }
    }
  }, 3000, true);

  const handleSelectRoom = useCallback((room: ApiRoom) => {
    setSelectedRoom(room);
  }, []);

  const handleBack = useCallback(() => {
    setSelectedRoom(null);
  }, []);

  const handleCreateRoom = async (name: string) => {
    const data = await createRoom(name);
    setSelectedRoom(data.room);
    const updated = await listRooms();
    setRooms(updated.rooms);
  };

  const handleJoinRoom = async () => {
    if (!selectedRoom || !user) return;
    if (selectedRoom.members?.includes(user.id)) return;
    try {
      const data = await joinRoom(selectedRoom.id);
      setSelectedRoom(data.room);
    } catch {
      // room may have expired
      setSelectedRoom(null);
    }
  };

  const ProfileMenu = () => (
    <div className="absolute right-0 top-11 z-30 w-56 rounded-xl bg-white ring-1 ring-stone-200/60 shadow-lg shadow-stone-200/50 py-1.5 animate-scale-in origin-top-right">
      <div className="px-4 py-2.5 border-b border-stone-100">
        <p className="text-sm font-semibold text-stone-800 truncate">{user?.username}</p>
        <p className="text-xs text-stone-400">Online</p>
      </div>
      <button onClick={() => { navigate("/profile"); setShowProfileMenu(false); }}
        className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-stone-600 hover:bg-stone-50 transition-colors">
        <svg className="h-4 w-4 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
        </svg>
        Profile
      </button>
      <button onClick={() => { navigate("/admin"); setShowProfileMenu(false); }}
        className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-stone-600 hover:bg-stone-50 transition-colors">
        <svg className="h-4 w-4 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
        </svg>
        Admin Panel
      </button>
      <button onClick={() => { logout(); setShowProfileMenu(false); }}
        className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        Sign Out
      </button>
    </div>
  );

  const isMember = selectedRoom?.members?.includes(user?.id || "");

  return (
    <div className="flex h-[100dvh] bg-[#faf8f5] overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        rooms={rooms}
        selectedRoom={selectedRoom}
        onSelectRoom={handleSelectRoom}
        onCreateRoom={() => setShowCreate(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        mobileOpen={sidebarOpen}
        onMobileClose={() => setSidebarOpen(false)}
        currentUserId={user?.id || ""}
      />

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop header */}
        <div className="hidden lg:flex items-center justify-between flex-shrink-0 bg-white/80 backdrop-blur-sm border-b border-stone-200/60 px-6 py-3">
          <div>
            {selectedRoom && (
              <span className="text-sm font-semibold text-stone-800">{selectedRoom.name}</span>
            )}
          </div>
          <div className="relative">
            <button onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-stone-100 transition-colors">
              <div className="h-8 w-8 rounded-full bg-amber-100 ring-2 ring-white flex items-center justify-center text-amber-700 font-bold text-sm">
                {user?.username?.[0]?.toUpperCase() || "?"}
              </div>
              <span className="text-sm font-medium text-stone-600 hidden xl:inline">{user?.username}</span>
            </button>
            {showProfileMenu && <ProfileMenu />}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col min-h-0">
          {isMobileChatActive ? (
            <>
              {!isMember && (
                <div className="flex-shrink-0 bg-amber-50 border-b border-amber-100 px-4 py-3 flex items-center justify-between">
                  <p className="text-sm text-amber-700 font-medium">You're not in this room yet.</p>
                  <button onClick={handleJoinRoom}
                    className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-600 transition-all">
                    Join Room
                  </button>
                </div>
              )}
              <ChatWindow
                room={selectedRoom!}
                onBack={handleBack}
              />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-[#faf8f5] p-4">
              {/* Mobile top bar */}
              <div className="lg:hidden fixed top-0 left-0 right-0 z-10 flex items-center justify-between bg-white/90 backdrop-blur-sm border-b border-stone-200/60 px-4 py-3">
                <button onClick={() => setSidebarOpen(true)}
                  className="rounded-xl p-2 hover:bg-stone-100 active:bg-stone-200 transition-colors">
                  <svg className="h-6 w-6 text-stone-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                  </svg>
                </button>
                <span className="text-base font-bold text-stone-800 tracking-tight">Rooms</span>
                <div className="relative">
                  <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="rounded-full">
                    <div className="h-8 w-8 rounded-full bg-amber-100 ring-2 ring-white flex items-center justify-center text-amber-700 font-bold text-sm">
                      {user?.username?.[0]?.toUpperCase() || "?"}
                    </div>
                  </button>
                  {showProfileMenu && <ProfileMenu />}
                </div>
              </div>

              <div className="text-center space-y-5 mt-[60px] lg:mt-0 animate-slide-up">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-amber-50 ring-1 ring-amber-100">
                  <svg className="h-12 w-12 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2}>
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-stone-800 tracking-tight">Welcome, {user?.username}</h3>
                  <p className="mt-2 text-sm text-stone-400 max-w-xs leading-relaxed">
                    Join an existing room or create a new one to start chatting. Rooms auto-delete after 24 hours.
                  </p>
                </div>
                <button
                  onClick={() => setShowCreate(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-amber-200/50 hover:bg-amber-600 active:scale-[0.97] transition-all"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Create Room
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <CreateRoomModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={handleCreateRoom}
      />
    </div>
  );
}
