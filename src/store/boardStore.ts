import { create } from 'zustand';
import type { BoardObject, Board } from '../types';

const STORAGE_KEY = 'ff14-strategy-boards';

interface HistoryEntry {
  objects: BoardObject[];
}

interface BoardStore {
  // 現在のボード
  board: Board;
  selectedIds: string[];

  // 履歴 (Undo/Redo)
  past: HistoryEntry[];
  future: HistoryEntry[];

  // 保存済みボード一覧
  savedBoards: Board[];

  // オブジェクト操作
  addObject: (obj: BoardObject) => void;
  updateObject: (id: string, patch: Partial<BoardObject>) => void;
  deleteObjects: (ids: string[]) => void;
  moveObjectLayer: (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;

  // 選択
  setSelectedIds: (ids: string[]) => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;

  // ボード管理
  newBoard: () => void;
  saveBoard: () => void;
  loadBoard: (id: string) => void;
  deleteBoard: (id: string) => void;
  renameBoard: (name: string) => void;
  loadSavedBoards: () => void;
}

function createEmptyBoard(): Board {
  return {
    id: crypto.randomUUID(),
    name: '新しいボード',
    objects: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export const useBoardStore = create<BoardStore>((set, get) => ({
  board: createEmptyBoard(),
  selectedIds: [],
  past: [],
  future: [],
  savedBoards: [],

  addObject: (obj) => {
    const { board, past } = get();
    set({
      board: {
        ...board,
        objects: [...board.objects, obj],
        updatedAt: Date.now(),
      },
      past: [...past, { objects: board.objects }],
      future: [],
    });
  },

  updateObject: (id, patch) => {
    const { board, past } = get();
    set({
      board: {
        ...board,
        objects: board.objects.map((o) =>
          o.id === id ? ({ ...o, ...patch } as BoardObject) : o
        ),
        updatedAt: Date.now(),
      },
      past: [...past, { objects: board.objects }],
      future: [],
    });
  },

  deleteObjects: (ids) => {
    const { board, past } = get();
    set({
      board: {
        ...board,
        objects: board.objects.filter((o) => !ids.includes(o.id)),
        updatedAt: Date.now(),
      },
      past: [...past, { objects: board.objects }],
      future: [],
      selectedIds: [],
    });
  },

  moveObjectLayer: (id, direction) => {
    const { board, past } = get();
    const objs = [...board.objects];
    const idx = objs.findIndex((o) => o.id === id);
    if (idx === -1) return;
    let newIdx = idx;
    if (direction === 'up') newIdx = Math.min(objs.length - 1, idx + 1);
    else if (direction === 'down') newIdx = Math.max(0, idx - 1);
    else if (direction === 'top') newIdx = objs.length - 1;
    else if (direction === 'bottom') newIdx = 0;
    if (newIdx === idx) return;
    const [item] = objs.splice(idx, 1);
    objs.splice(newIdx, 0, item);
    set({
      board: { ...board, objects: objs, updatedAt: Date.now() },
      past: [...past, { objects: board.objects }],
      future: [],
    });
  },

  setSelectedIds: (ids) => set({ selectedIds: ids }),

  undo: () => {
    const { past, board, future } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    set({
      board: { ...board, objects: prev.objects },
      past: past.slice(0, -1),
      future: [{ objects: board.objects }, ...future],
      selectedIds: [],
    });
  },

  redo: () => {
    const { past, board, future } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      board: { ...board, objects: next.objects },
      past: [...past, { objects: board.objects }],
      future: future.slice(1),
      selectedIds: [],
    });
  },

  newBoard: () => {
    set({
      board: createEmptyBoard(),
      selectedIds: [],
      past: [],
      future: [],
    });
  },

  saveBoard: () => {
    const { board, savedBoards } = get();
    const updated = board.updatedAt !== board.createdAt
      ? board
      : { ...board, updatedAt: Date.now() };
    const exists = savedBoards.findIndex((b) => b.id === board.id);
    const newSaved = exists >= 0
      ? savedBoards.map((b) => (b.id === board.id ? updated : b))
      : [...savedBoards, updated];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSaved));
    set({ savedBoards: newSaved, board: updated });
  },

  loadBoard: (id) => {
    const { savedBoards } = get();
    const board = savedBoards.find((b) => b.id === id);
    if (!board) return;
    set({ board, selectedIds: [], past: [], future: [] });
  },

  deleteBoard: (id) => {
    const { savedBoards } = get();
    const newSaved = savedBoards.filter((b) => b.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSaved));
    set({ savedBoards: newSaved });
  },

  renameBoard: (name) => {
    const { board } = get();
    set({ board: { ...board, name } });
  },

  loadSavedBoards: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) set({ savedBoards: JSON.parse(raw) });
    } catch {
      // ignore
    }
  },
}));
