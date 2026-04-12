import { create } from 'zustand';
import type { BoardObject, Board, Phase, ArenaType } from '../types';

const STORAGE_KEY = 'ff14-strategy-boards';

// リアルタイム同期コールバック（循環importを避けるため遅延注入）
let onBoardChange: ((board: Board) => void) | null = null;
let onPhaseChange: ((index: number) => void) | null = null;
export function setRealtimeCallbacks(
  boardCb: (board: Board) => void,
  phaseCb: (index: number) => void
) {
  onBoardChange = boardCb;
  onPhaseChange = phaseCb;
}

interface HistoryEntry {
  phases: Phase[];
  activePhaseIndex: number;
}

interface BoardStore {
  board: Board;
  selectedIds: string[];
  past: HistoryEntry[];
  future: HistoryEntry[];
  savedBoards: Board[];

  // 現在フェーズのオブジェクト操作
  addObject: (obj: BoardObject) => void;
  updateObject: (id: string, patch: Partial<BoardObject>) => void;
  deleteObjects: (ids: string[]) => void;
  duplicateObjects: (ids: string[]) => void;
  moveObjectLayer: (id: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
  reorderObjects: (fromIndex: number, toIndex: number) => void;
  setArenaType: (type: ArenaType) => void;
  setCanvasBgColor: (color: string) => void;
  setArenaColor: (color: string) => void;

  // 選択
  setSelectedIds: (ids: string[]) => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;

  // フェーズ操作
  addPhase: () => void;
  removePhase: (index: number) => void;
  setActivePhase: (index: number) => void;
  renamePhase: (index: number, name: string) => void;
  duplicatePhase: (index: number) => void;
  movePhase: (from: number, to: number) => void;

  // ボード管理
  newBoard: () => void;
  saveBoard: () => void;
  loadBoard: (id: string) => void;
  deleteBoard: (id: string) => void;
  renameBoard: (name: string) => void;
  loadSavedBoards: () => void;
}

function makePhase(name: string): Phase {
  return { id: crypto.randomUUID(), name, objects: [] };
}

function createEmptyBoard(): Board {
  return {
    id: crypto.randomUUID(),
    name: '新しいボード',
    phases: [makePhase('フェーズ 1')],
    activePhaseIndex: 0,
    arenaType: 'circle',
    canvasBgColor: '#1a1a2e',
    arenaColor: '#2a2a3e',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

/** 旧形式（phases未定義）のボードを新形式に変換 */
function migrateBoard(raw: unknown): Board {
  const b = raw as Record<string, unknown>;
  if (!b.phases) {
    const objects = (b.objects as BoardObject[]) ?? [];
    return {
      id: b.id as string,
      name: b.name as string,
      phases: [{ id: crypto.randomUUID(), name: 'フェーズ 1', objects }],
      activePhaseIndex: 0,
      arenaType: (b.arenaType as ArenaType) ?? 'circle',
      canvasBgColor: (b.canvasBgColor as string) ?? '#1a1a2e',
      arenaColor: (b.arenaColor as string) ?? '#2a2a3e',
      createdAt: b.createdAt as number,
      updatedAt: b.updatedAt as number,
    };
  }
  const board = b as unknown as Board;
  if (!board.arenaType) board.arenaType = 'circle';
  if (!board.canvasBgColor) board.canvasBgColor = '#1a1a2e';
  if (!board.arenaColor) board.arenaColor = '#2a2a3e';
  return board;
}

function snapshot(board: Board): HistoryEntry {
  return {
    phases: JSON.parse(JSON.stringify(board.phases)),
    activePhaseIndex: board.activePhaseIndex,
  };
}

function applySnapshot(board: Board, entry: HistoryEntry): Board {
  return { ...board, phases: entry.phases, activePhaseIndex: entry.activePhaseIndex };
}

export const useBoardStore = create<BoardStore>((set, get) => ({
  board: createEmptyBoard(),
  selectedIds: [],
  past: [],
  future: [],
  savedBoards: [],

  // ── 現在フェーズへの操作ヘルパー ──────────────────────────
  addObject: (obj) => {
    const { board, past } = get();
    const phases = board.phases.map((p, i) =>
      i === board.activePhaseIndex ? { ...p, objects: [...p.objects, obj] } : p
    );
    set({ board: { ...board, phases, updatedAt: Date.now() }, past: [...past, snapshot(board)], future: [] });
  },

  updateObject: (id, patch) => {
    const { board, past } = get();
    const phases = board.phases.map((p, i) =>
      i === board.activePhaseIndex
        ? { ...p, objects: p.objects.map((o) => o.id === id ? ({ ...o, ...patch } as BoardObject) : o) }
        : p
    );
    set({ board: { ...board, phases, updatedAt: Date.now() }, past: [...past, snapshot(board)], future: [] });
  },

  deleteObjects: (ids) => {
    const { board, past } = get();
    const phases = board.phases.map((p, i) =>
      i === board.activePhaseIndex ? { ...p, objects: p.objects.filter((o) => !ids.includes(o.id)) } : p
    );
    set({ board: { ...board, phases, updatedAt: Date.now() }, past: [...past, snapshot(board)], future: [], selectedIds: [] });
  },

  moveObjectLayer: (id, direction) => {
    const { board, past } = get();
    const phase = board.phases[board.activePhaseIndex];
    const objs = [...phase.objects];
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
    const phases = board.phases.map((p, i) => i === board.activePhaseIndex ? { ...p, objects: objs } : p);
    set({ board: { ...board, phases, updatedAt: Date.now() }, past: [...past, snapshot(board)], future: [] });
  },

  duplicateObjects: (ids) => {
    const { board, past } = get();
    const phase = board.phases[board.activePhaseIndex];
    if (!phase) return;
    const copies = phase.objects
      .filter((o) => ids.includes(o.id))
      .map((o) => ({ ...JSON.parse(JSON.stringify(o)), id: crypto.randomUUID(), x: o.x + 16, y: o.y + 16 }));
    const phases = board.phases.map((p, i) =>
      i === board.activePhaseIndex ? { ...p, objects: [...p.objects, ...copies] } : p
    );
    set({ board: { ...board, phases, updatedAt: Date.now() }, past: [...past, snapshot(board)], future: [], selectedIds: copies.map((c) => c.id) });
  },

  reorderObjects: (fromIndex, toIndex) => {
    const { board, past } = get();
    const phase = board.phases[board.activePhaseIndex];
    if (!phase) return;
    const objs = [...phase.objects];
    const [item] = objs.splice(fromIndex, 1);
    objs.splice(toIndex, 0, item);
    const phases = board.phases.map((p, i) => i === board.activePhaseIndex ? { ...p, objects: objs } : p);
    set({ board: { ...board, phases, updatedAt: Date.now() }, past: [...past, snapshot(board)], future: [] });
  },

  setArenaType: (type) => {
    const { board } = get();
    set({ board: { ...board, arenaType: type, updatedAt: Date.now() } });
  },

  setCanvasBgColor: (color) => {
    const { board } = get();
    set({ board: { ...board, canvasBgColor: color, updatedAt: Date.now() } });
  },

  setArenaColor: (color) => {
    const { board } = get();
    set({ board: { ...board, arenaColor: color, updatedAt: Date.now() } });
  },

  setSelectedIds: (ids) => set({ selectedIds: ids }),

  // ── Undo/Redo ──────────────────────────────────────────────
  undo: () => {
    const { past, board, future } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    set({ board: applySnapshot(board, prev), past: past.slice(0, -1), future: [snapshot(board), ...future], selectedIds: [] });
  },

  redo: () => {
    const { past, board, future } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({ board: applySnapshot(board, next), past: [...past, snapshot(board)], future: future.slice(1), selectedIds: [] });
  },

  // ── フェーズ操作 ──────────────────────────────────────────
  addPhase: () => {
    const { board, past } = get();
    const name = `フェーズ ${board.phases.length + 1}`;
    const phases = [...board.phases, makePhase(name)];
    set({
      board: { ...board, phases, activePhaseIndex: phases.length - 1, updatedAt: Date.now() },
      past: [...past, snapshot(board)], future: [], selectedIds: [],
    });
  },

  removePhase: (index) => {
    const { board, past } = get();
    if (board.phases.length <= 1) return; // 最低1フェーズ
    const phases = board.phases.filter((_, i) => i !== index);
    const activePhaseIndex = Math.min(board.activePhaseIndex, phases.length - 1);
    set({
      board: { ...board, phases, activePhaseIndex, updatedAt: Date.now() },
      past: [...past, snapshot(board)], future: [], selectedIds: [],
    });
  },

  setActivePhase: (index) => {
    const { board } = get();
    set({ board: { ...board, activePhaseIndex: index }, selectedIds: [] });
    onPhaseChange?.(index);
  },

  renamePhase: (index, name) => {
    const { board } = get();
    const phases = board.phases.map((p, i) => i === index ? { ...p, name } : p);
    set({ board: { ...board, phases, updatedAt: Date.now() } });
  },

  duplicatePhase: (index) => {
    const { board, past } = get();
    const src = board.phases[index];
    const copy: Phase = {
      id: crypto.randomUUID(),
      name: `${src.name} (コピー)`,
      objects: JSON.parse(JSON.stringify(src.objects)),
    };
    const phases = [...board.phases.slice(0, index + 1), copy, ...board.phases.slice(index + 1)];
    set({
      board: { ...board, phases, activePhaseIndex: index + 1, updatedAt: Date.now() },
      past: [...past, snapshot(board)], future: [], selectedIds: [],
    });
  },

  movePhase: (from, to) => {
    const { board, past } = get();
    const phases = [...board.phases];
    const [item] = phases.splice(from, 1);
    phases.splice(to, 0, item);
    const activePhaseIndex = from === board.activePhaseIndex ? to : board.activePhaseIndex;
    set({ board: { ...board, phases, activePhaseIndex, updatedAt: Date.now() }, past: [...past, snapshot(board)], future: [] });
  },

  // ── ボード管理 ────────────────────────────────────────────
  newBoard: () => set({ board: createEmptyBoard(), selectedIds: [], past: [], future: [] }),

  saveBoard: () => {
    const { board, savedBoards } = get();
    const updated = { ...board, updatedAt: Date.now() };
    const exists = savedBoards.findIndex((b) => b.id === board.id);
    const newSaved = exists >= 0 ? savedBoards.map((b) => (b.id === board.id ? updated : b)) : [...savedBoards, updated];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSaved));
    set({ savedBoards: newSaved, board: updated });
  },

  loadBoard: (id) => {
    const { savedBoards } = get();
    const board = savedBoards.find((b) => b.id === id);
    if (!board) return;
    set({ board: migrateBoard(board), selectedIds: [], past: [], future: [] });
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
      if (raw) {
        const boards = (JSON.parse(raw) as unknown[]).map(migrateBoard);
        set({ savedBoards: boards });
      }
    } catch { /* ignore */ }
  },
}));

// board変更をsubscribeして onBoardChange を呼ぶ
let prevBoard = useBoardStore.getState().board;
useBoardStore.subscribe((state) => {
  if (state.board !== prevBoard) {
    prevBoard = state.board;
    onBoardChange?.(state.board);
  }
});
