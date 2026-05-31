import { WebSocket, WebSocketServer } from "ws";
import { IncomingMessage } from "http";
import { logger } from "./logger";

interface Participant {
  ws: WebSocket;
  userId: string;
  displayName: string;
  joinedAt: number;
  lastHeartbeat: number;
  isActive: boolean;
}

interface Room {
  id: string;
  participants: Map<string, Participant>;
  sessionStartedAt: number | null;
  durationMinutes: number;
  collectiveGrowthPoints: number;
  treeName: string;
}

const rooms = new Map<string, Room>();
const HEARTBEAT_TIMEOUT = 15_000;

function broadcast(room: Room, payload: object, exclude?: string) {
  const msg = JSON.stringify(payload);
  for (const [uid, p] of room.participants) {
    if (uid !== exclude && p.ws.readyState === WebSocket.OPEN) {
      p.ws.send(msg);
    }
  }
}

function getRoomSnapshot(room: Room) {
  return {
    type: "room_state",
    roomId: room.id,
    treeName: room.treeName,
    sessionStartedAt: room.sessionStartedAt,
    durationMinutes: room.durationMinutes,
    collectiveGrowthPoints: room.collectiveGrowthPoints,
    participants: Array.from(room.participants.values()).map((p) => ({
      userId: p.userId,
      displayName: p.displayName,
      isActive: p.isActive,
      joinedAt: p.joinedAt,
    })),
  };
}

function checkAndUpdateGrowth(room: Room) {
  const activeCount = Array.from(room.participants.values()).filter(
    (p) => p.isActive,
  ).length;
  const shouldGrow = activeCount > 0 && room.sessionStartedAt !== null;
  broadcast(room, { type: "growth_tick", growing: shouldGrow, activeCount });
}

function getOrCreateRoom(roomId: string): Room {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      participants: new Map(),
      sessionStartedAt: null,
      durationMinutes: 25,
      collectiveGrowthPoints: 0,
      treeName: "Shared Bonsai",
    });
  }
  return rooms.get(roomId)!;
}

function cleanRoom(roomId: string, userId: string) {
  const room = rooms.get(roomId);
  if (!room) return;
  room.participants.delete(userId);
  if (room.participants.size === 0) {
    rooms.delete(roomId);
    logger.info({ roomId }, "Room deleted (empty)");
  }
}

// Heartbeat monitor — marks participants inactive if silent
setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    let changed = false;
    for (const p of room.participants.values()) {
      const wasActive = p.isActive;
      p.isActive = now - p.lastHeartbeat < HEARTBEAT_TIMEOUT;
      if (wasActive !== p.isActive) changed = true;
    }
    if (changed) {
      broadcast(room, getRoomSnapshot(room));
      checkAndUpdateGrowth(room);
    }
  }
}, 5_000);

export function attachWebSocketServer(wss: WebSocketServer) {
  wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const roomId = url.searchParams.get("roomId") ?? "default";
    const userId = url.searchParams.get("userId") ?? crypto.randomUUID();
    const displayName = url.searchParams.get("name") ?? "Gardener";

    const room = getOrCreateRoom(roomId);
    const participant: Participant = {
      ws,
      userId,
      displayName,
      joinedAt: Date.now(),
      lastHeartbeat: Date.now(),
      isActive: true,
    };
    room.participants.set(userId, participant);

    logger.info({ roomId, userId, displayName }, "Participant joined");

    // Send current state to newcomer
    ws.send(JSON.stringify(getRoomSnapshot(room)));
    // Tell others
    broadcast(room, getRoomSnapshot(room), userId);

    ws.on("message", (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      switch (msg.type) {
        case "heartbeat":
          participant.lastHeartbeat = Date.now();
          participant.isActive = true;
          ws.send(JSON.stringify({ type: "heartbeat_ack" }));
          break;

        case "start_session": {
          room.sessionStartedAt = Date.now();
          room.durationMinutes = (msg.durationMinutes as number) ?? 25;
          room.collectiveGrowthPoints = 0;
          broadcast(room, getRoomSnapshot(room));
          break;
        }

        case "end_session": {
          room.sessionStartedAt = null;
          broadcast(room, getRoomSnapshot(room));
          break;
        }

        case "growth_point": {
          room.collectiveGrowthPoints = Math.min(
            100,
            room.collectiveGrowthPoints + 1,
          );
          broadcast(room, {
            type: "growth_update",
            collectiveGrowthPoints: room.collectiveGrowthPoints,
          });
          break;
        }

        case "set_inactive": {
          participant.isActive = false;
          broadcast(room, getRoomSnapshot(room));
          checkAndUpdateGrowth(room);
          break;
        }

        default:
          break;
      }
    });

    ws.on("close", () => {
      logger.info({ roomId, userId }, "Participant left");
      cleanRoom(roomId, userId);
      const remaining = rooms.get(roomId);
      if (remaining) broadcast(remaining, getRoomSnapshot(remaining));
    });

    ws.on("error", (err) => {
      logger.error({ err, userId, roomId }, "WebSocket error");
    });
  });
}
