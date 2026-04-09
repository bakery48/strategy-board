import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' },
});

// ─── 型定義 ───────────────────────────────────────────────────
interface Peer {
  id: string;
  name: string;
  color: string;
  cursor: { x: number; y: number } | null;
}

interface Room {
  boardJson: string | null;       // 最新のボード状態 (JSON文字列)
  activePhaseIndex: number;
  peers: Map<string, Peer>;
}

const rooms = new Map<string, Room>();

const PEER_COLORS = [
  '#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff',
  '#ff922b', '#cc5de8', '#20c997', '#f06595',
];

function getRoom(roomId: string): Room {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, { boardJson: null, activePhaseIndex: 0, peers: new Map() });
  }
  return rooms.get(roomId)!;
}

function colorForIndex(n: number) {
  return PEER_COLORS[n % PEER_COLORS.length];
}

function peersArray(room: Room): Peer[] {
  return Array.from(room.peers.values());
}

// ─── Socket.io ───────────────────────────────────────────────
io.on('connection', (socket) => {
  let currentRoomId: string | null = null;

  // ルーム参加
  socket.on('join', ({ roomId, name }: { roomId: string; name: string }) => {
    currentRoomId = roomId;
    socket.join(roomId);

    const room = getRoom(roomId);
    const color = colorForIndex(room.peers.size);
    const peer: Peer = { id: socket.id, name, color, cursor: null };
    room.peers.set(socket.id, peer);

    // 参加者へ現在のルーム状態を送る
    socket.emit('room-state', {
      boardJson: room.boardJson,
      activePhaseIndex: room.activePhaseIndex,
      peers: peersArray(room),
    });

    // 他の参加者へ通知
    socket.to(roomId).emit('peer-joined', peer);
  });

  // ボード更新（全体同期）
  socket.on('board-sync', ({ boardJson }: { boardJson: string }) => {
    if (!currentRoomId) return;
    const room = getRoom(currentRoomId);
    room.boardJson = boardJson;
    // 送信者以外に配信
    socket.to(currentRoomId).emit('board-synced', { boardJson, fromId: socket.id });
  });

  // フェーズ変更
  socket.on('phase-change', ({ activePhaseIndex }: { activePhaseIndex: number }) => {
    if (!currentRoomId) return;
    getRoom(currentRoomId).activePhaseIndex = activePhaseIndex;
    socket.to(currentRoomId).emit('peer-phase-changed', { fromId: socket.id, activePhaseIndex });
  });

  // カーソル移動
  socket.on('cursor', ({ x, y }: { x: number; y: number }) => {
    if (!currentRoomId) return;
    const room = getRoom(currentRoomId);
    const peer = room.peers.get(socket.id);
    if (peer) {
      peer.cursor = { x, y };
      socket.to(currentRoomId).emit('peer-cursor', { id: socket.id, x, y });
    }
  });

  // 切断
  socket.on('disconnect', () => {
    if (!currentRoomId) return;
    const room = rooms.get(currentRoomId);
    if (!room) return;
    room.peers.delete(socket.id);
    io.to(currentRoomId).emit('peer-left', { id: socket.id });
    // 空になったルームは削除
    if (room.peers.size === 0) rooms.delete(currentRoomId);
  });
});

// ─── ヘルスチェック ───────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ ok: true, rooms: rooms.size }));

const PORT = process.env.PORT ?? 3001;
httpServer.listen(PORT, () => {
  console.log(`[server] Socket.io ready on http://localhost:${PORT}`);
});
