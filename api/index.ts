import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  createUser,
  getUserByToken,
  createRoom,
  getRoom,
  listRooms,
  joinRoom,
  leaveRoom,
  deleteRoom,
  addMessage,
  getMessages,
  getStats,
} from "./store";

function json(res: VercelResponse, data: unknown, status = 200) {
  res.status(status).setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}

function body(req: VercelRequest): Record<string, unknown> {
  try {
    return typeof req.body === "string" ? JSON.parse(req.body) : req.body ?? {};
  } catch {
    return {};
  }
}

function getToken(req: VercelRequest): string | null {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7);
  // Also check query param for SSE/polling
  const q = (req.query?.token as string) || "";
  return q || null;
}

function requireAuth(req: VercelRequest, res: VercelResponse) {
  const token = getToken(req);
  if (!token) { json(res, { error: "Missing token" }, 401); return null; }
  const user = getUserByToken(token);
  if (!user) { json(res, { error: "Invalid or expired token" }, 401); return null; }
  return user;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(204).end();

  // Parse the path
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const path = url.pathname.replace(/^\/api/, "") || "/";
  const segments = path.split("/").filter(Boolean);

  try {
    // ── POST /api/auth ──
    if (req.method === "POST" && segments[0] === "auth") {
      const { username } = body(req);
      if (!username || typeof username !== "string" || username.trim().length < 2) {
        return json(res, { error: "Username must be at least 2 characters" }, 400);
      }
      const clean = username.trim().slice(0, 30);
      const { user, token } = createUser(clean);
      return json(res, { user, token });
    }

    // ── GET /api/me ──
    if (req.method === "GET" && segments[0] === "me") {
      const user = requireAuth(req, res);
      if (!user) return;
      return json(res, { user });
    }

    // ── GET /api/rooms ──
    if (req.method === "GET" && segments[0] === "rooms" && !segments[1]) {
      const user = requireAuth(req, res);
      if (!user) return;
      return json(res, { rooms: listRooms() });
    }

    // ── POST /api/rooms ──
    if (req.method === "POST" && segments[0] === "rooms" && !segments[1]) {
      const user = requireAuth(req, res);
      if (!user) return;
      const { name } = body(req);
      if (!name || typeof name !== "string" || name.trim().length < 1) {
        return json(res, { error: "Room name is required" }, 400);
      }
      const room = createRoom(name.trim().slice(0, 60), user.id, user.username);
      return json(res, { room }, 201);
    }

    // ── GET /api/rooms/:id ──
    if (req.method === "GET" && segments[0] === "rooms" && segments[1]) {
      const user = requireAuth(req, res);
      if (!user) return;
      const room = getRoom(segments[1]);
      if (!room) return json(res, { error: "Room not found or expired" }, 404);
      return json(res, { room });
    }

    // ── PATCH /api/rooms/:id/join ──
    if (req.method === "PATCH" && segments[0] === "rooms" && segments[2] === "join") {
      const user = requireAuth(req, res);
      if (!user) return;
      const room = joinRoom(segments[1], user.id);
      if (!room) return json(res, { error: "Room not found or expired" }, 404);
      return json(res, { room });
    }

    // ── PATCH /api/rooms/:id/leave ──
    if (req.method === "PATCH" && segments[0] === "rooms" && segments[2] === "leave") {
      const user = requireAuth(req, res);
      if (!user) return;
      const room = leaveRoom(segments[1], user.id);
      return json(res, { room, deleted: room === null });
    }

    // ── DELETE /api/rooms/:id ──
    if (req.method === "DELETE" && segments[0] === "rooms" && segments[1]) {
      const user = requireAuth(req, res);
      if (!user) return;
      const ok = deleteRoom(segments[1], user.id);
      if (!ok) return json(res, { error: "Not allowed or room not found" }, 403);
      return json(res, { deleted: true });
    }

    // ── GET /api/rooms/:id/messages?since=123 ──
    if (req.method === "GET" && segments[0] === "rooms" && segments[2] === "messages") {
      const user = requireAuth(req, res);
      if (!user) return;
      const since = url.searchParams.get("since");
      const msgs = getMessages(segments[1], since ? parseInt(since) : undefined);
      return json(res, { messages: msgs });
    }

    // ── POST /api/rooms/:id/messages ──
    if (req.method === "POST" && segments[0] === "rooms" && segments[2] === "messages") {
      const user = requireAuth(req, res);
      if (!user) return;
      const { text } = body(req);
      if (!text || typeof text !== "string" || text.trim().length < 1) {
        return json(res, { error: "Message text is required" }, 400);
      }
      const msg = addMessage(segments[1], user.id, user.username, text.trim().slice(0, 2000));
      if (!msg) return json(res, { error: "Room not found or you are not a member" }, 404);
      return json(res, { message: msg }, 201);
    }

    // ── GET /api/stats ──
    if (req.method === "GET" && segments[0] === "stats") {
      return json(res, getStats());
    }

    // 404
    return json(res, { error: "Not found" }, 404);
  } catch (err) {
    console.error("API error:", err);
    return json(res, { error: "Internal server error" }, 500);
  }
}
