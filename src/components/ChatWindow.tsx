import { useEffect, useRef, useState } from "react";
import { useAuth } from "../lib/auth";
import { sendMessage, getMessages } from "../lib/api";
import { usePolling } from "../lib/usePolling";
import { MessageBubble } from "./Message";
import type { ApiMessage, ApiRoom } from "../types";

interface Props {
  room: ApiRoom;
  onBack?: () => void;
}

export default function ChatWindow({ room, onBack }: Props) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ApiMessage[]>(room.messages || []);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastMsgTime = useRef<number>(0);

  // Poll for new messages every 2 seconds
  usePolling(async () => {
    try {
      const data = await getMessages(room.id, lastMsgTime.current || undefined);
      if (data.messages.length > 0) {
        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const newMsgs = data.messages.filter((m) => !existingIds.has(m.id));
          if (newMsgs.length === 0) return prev;
          return [...prev, ...newMsgs];
        });
        lastMsgTime.current = Date.now();
      }
    } catch {
      // silent
    }
  }, 2000, true);

  // Scroll to bottom on new messages
  useEffect(() => {
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending || !user) return;

    setSending(true);
    const trimmed = text.trim();
    setText("");
    try {
      const data = await sendMessage(room.id, trimmed);
      setMessages((prev) => [...prev, data.message]);
      lastMsgTime.current = Date.now();
      inputRef.current?.focus();
    } catch {
      setText(trimmed);
      setError("Failed to send. Tap to retry.");
    } finally {
      setSending(false);
    }
  };

  const memberCount = room.members?.length || 1;
  const timeLeft = room.createdAt
    ? Math.max(0, 24 - Math.floor((Date.now() - room.createdAt) / 3600000))
    : 24;

  return (
    <div className="flex flex-col h-full bg-[#faf8f5]">
      {/* Header */}
      <div className="flex items-center gap-3 flex-shrink-0 bg-white/80 backdrop-blur-sm border-b border-stone-200/60 px-3 py-2.5 lg:px-5 lg:py-3">
        {onBack && (
          <button
            onClick={onBack}
            className="rounded-xl p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 active:bg-stone-200 transition-colors lg:hidden"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}
        <div className="flex-shrink-0 h-9 w-9 lg:h-11 lg:w-11 rounded-full bg-amber-100 ring-2 ring-white flex items-center justify-center text-amber-700 font-bold text-sm lg:text-base">
          {room.name[0]?.toUpperCase() || "#"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-stone-800 truncate">{room.name}</p>
          <p className="text-[11px] text-stone-400">
            {memberCount} member{memberCount !== 1 ? "s" : ""} · expires in ~{timeLeft}h
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <button
          onClick={() => setError(null)}
          className="flex-shrink-0 mx-3 mt-2 px-4 py-2 rounded-xl bg-red-50 border border-red-100 text-xs text-red-600 text-center hover:bg-red-100 transition-colors"
        >
          {error}
        </button>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-4 lg:px-5 lg:py-5">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50">
                <svg className="h-8 w-8 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <p className="text-sm text-stone-400">No messages yet</p>
              <p className="text-xs text-stone-300">Be the first to say something</p>
            </div>
          </div>
        )}
        {messages.map((msg, i) => {
          const prev = i > 0 ? messages[i - 1] : null;
          const showAvatar = !prev || prev.senderId !== msg.senderId;
          return (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.senderId === user?.id}
              showAvatar={showAvatar}
            />
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="flex items-end gap-2 flex-shrink-0 bg-white/80 backdrop-blur-sm border-t border-stone-200/60 p-2.5 lg:p-4"
      >
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message…"
          className="flex-1 min-w-0 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-none transition-all focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-50 placeholder:text-stone-300"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm transition-all hover:bg-amber-600 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {sending ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-white" />
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          )}
        </button>
      </form>
    </div>
  );
}
