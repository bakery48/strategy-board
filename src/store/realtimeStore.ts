import { create } from 'zustand';
import { getSocket } from '../lib/socket';
import { useBoardStore } from './boardStore';
import type { Board } from '../types';

export interface Peer {
  id: string;
  name: string;
  color: string;
  cursor: { x: number; y: number } | null;
}

interface RealtimeStore {
  connected: boolean;
  roomId: string | null;
  myName: string;
  peers: Peer[];

  join: (roomId: string, name: string) => void;
  leave: () => void;
  syncBoard: (board: Board) => void;
  syncPhase: (index: number) => void;
  sendCursor: (x: number, y: number) => void;
  setMyName: (name: string) => void;
}

export const useRealtimeStore = create<RealtimeStore>((set, get) => ({
  connected: false,
  roomId: null,
  myName: 'プレイヤー',
  peers: [],

  setMyName: (name) => set({ myName: name }),

  join: (roomId, name) => {
    const socket = getSocket();

    // イベントリスナー登録（重複防止のため一度外す）
    socket.off('room-state');
    socket.off('peer-joined');
    socket.off('peer-left');
    socket.off('board-synced');
    socket.off('peer-cursor');
    socket.off('peer-phase-changed');
    socket.off('connect');
    socket.off('disconnect');

    socket.on('connect', () => {
      set({ connected: true });
      socket.emit('join', { roomId, name });
    });

    socket.on('disconnect', () => {
      set({ connected: false });
    });

    // サーバーから現在のルーム状態を受信
    socket.on('room-state', ({ boardJson, peers }: { boardJson: string | null; peers: Peer[]; activePhaseIndex: number }) => {
      set({ peers });
      if (boardJson) {
        try {
          const board = JSON.parse(boardJson) as Board;
          useBoardStore.setState({ board, past: [], future: [], selectedIds: [] });
        } catch { /* ignore */ }
      }
    });

    // 他のユーザーが参加
    socket.on('peer-joined', (peer: Peer) => {
      set((s) => ({ peers: [...s.peers.filter((p) => p.id !== peer.id), peer] }));
    });

    // 他のユーザーが退出
    socket.on('peer-left', ({ id }: { id: string }) => {
      set((s) => ({ peers: s.peers.filter((p) => p.id !== id) }));
    });

    // ボード更新を受信して適用
    socket.on('board-synced', ({ boardJson }: { boardJson: string }) => {
      try {
        const board = JSON.parse(boardJson) as Board;
        useBoardStore.setState({ board, selectedIds: [] });
      } catch { /* ignore */ }
    });

    // カーソル位置更新
    socket.on('peer-cursor', ({ id, x, y }: { id: string; x: number; y: number }) => {
      set((s) => ({
        peers: s.peers.map((p) => p.id === id ? { ...p, cursor: { x, y } } : p),
      }));
    });

    // フェーズ変更を受信
    socket.on('peer-phase-changed', ({ activePhaseIndex }: { activePhaseIndex: number }) => {
      const board = useBoardStore.getState().board;
      useBoardStore.setState({ board: { ...board, activePhaseIndex }, selectedIds: [] });
    });

    socket.connect();
    set({ roomId, myName: name });
  },

  leave: () => {
    const socket = getSocket();
    socket.disconnect();
    set({ connected: false, roomId: null, peers: [] });
  },

  syncBoard: (board) => {
    const { connected } = get();
    if (!connected) return;
    getSocket().emit('board-sync', { boardJson: JSON.stringify(board) });
  },

  syncPhase: (index) => {
    const { connected } = get();
    if (!connected) return;
    getSocket().emit('phase-change', { activePhaseIndex: index });
  },

  sendCursor: (x, y) => {
    const { connected } = get();
    if (!connected) return;
    getSocket().emit('cursor', { x, y });
  },
}));
