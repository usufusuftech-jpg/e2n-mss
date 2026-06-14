// ─── In-Memory JSON Store with 24h TTL ───

const ROOM_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface StoredUser {
  id: string;
  username: string;
  createdAt: number;
}

export interface StoredMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: number;
}

export interface StoredRoom {
  id: string;
  name: string;
  creatorId: string;
  creatorName: string;
  members: string[]; // user IDs
  messages: StoredMessage[];
  createdAt: number;
}

// Global in-memory maps (survive between warm invocations)
const users = new Map<string, StoredUser>();
const tokens = new Map<string, string>(); // token -> userId
const rooms = new Map<string, StoredRoom>();

// ─── Helpers ───

let _counter = Date.now();
export function uid(): string {
  return (++_counter).toString(36) + Math.random().toString(36).slice(2, 8);
}

export function now(): number {
  return Date.now();
}

export function cleanExpiredRooms(): number {
  const cutoff = now() - ROOM_TTL_MS;
  let removed = 0;
  for (const [id, room] of rooms) {
    if (room.createdAt < cutoff) {
      rooms.delete(id);
      removed++;
    }
  }
  return removed;
}

// ─── User operations ───

export function createUser(username: string): { user: StoredUser; token: string } {
  const existing = [...users.values()].find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
  if (existing) {
    // Re-login: generate new token
    const token = uid() + uid();
    tokens.set(token, existing.id);
    return { user: existing, token };
  }

  const id = uid();
  const user: StoredUser = { id, username, createdAt: now() };
  users.set(id, user);
  const token = uid() + uid();
  tokens.set(token, id);
  return { user, token };
}

export function getUserByToken(token: string): StoredUser | null {
  const userId = tokens.get(token);
  if (!userId) return null;
  return users.get(userId) || null;
}

// ─── Room operations ───

export function createRoom(name: string, userId: string, userName: string): StoredRoom {
  cleanExpiredRooms();
  const id = uid();
  const room: StoredRoom = {
    id,
    name,
    creatorId: userId,
    creatorName: userName,
    members: [userId],
    messages: [],
    createdAt: now(),
  };
  rooms.set(id, room);
  return room;
}

export function getRoom(id: string): StoredRoom | null {
  const room = rooms.get(id);
  if (!room) return null;
  if (now() - room.createdAt > ROOM_TTL_MS) {
    rooms.delete(id);
    return null;
  }
  return room;
}

export function listRooms(): StoredRoom[] {
  cleanExpiredRooms();
  return [...rooms.values()].sort((a, b) => b.createdAt - a.createdAt);
}

export function joinRoom(roomId: string, userId: string): StoredRoom | null {
  const room = getRoom(roomId);
  if (!room) return null;
  if (!room.members.includes(userId)) {
    room.members.push(userId);
  }
  return room;
}

export function leaveRoom(roomId: string, userId: string): StoredRoom | null {
  const room = getRoom(roomId);
  if (!room) return null;
  room.members = room.members.filter((m) => m !== userId);
  // If empty, delete
  if (room.members.length === 0) {
    rooms.delete(roomId);
    return null;
  }
  return room;
}

export function deleteRoom(roomId: string, userId: string): boolean {
  const room = rooms.get(roomId);
  if (!room) return false;
  if (room.creatorId !== userId) return false;
  rooms.delete(roomId);
  return true;
}

export function addMessage(
  roomId: string,
  userId: string,
  userName: string,
  text: string
): StoredMessage | null {
  const room = getRoom(roomId);
  if (!room) return null;
  if (!room.members.includes(userId)) return null;

  const msg: StoredMessage = {
    id: uid(),
    senderId: userId,
    senderName: userName,
    text: text.trim(),
    createdAt: now(),
  };
  room.messages.push(msg);

  // Keep only last 500 messages per room
  if (room.messages.length > 500) {
    room.messages = room.messages.slice(-500);
  }

  return msg;
}

export function getMessages(
  roomId: string,
  since?: number
): StoredMessage[] {
  const room = getRoom(roomId);
  if (!room) return [];
  if (since) {
    return room.messages.filter((m) => m.createdAt > since);
  }
  return room.messages;
}

// ─── Stats ───

export function getStats() {
  cleanExpiredRooms();
  return {
    users: users.size,
    rooms: rooms.size,
    totalMessages: [...rooms.values()].reduce((s, r) => s + r.messages.length, 0),
    uptime: process.uptime?.() ?? 0,
  };
}
