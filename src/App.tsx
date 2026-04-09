import { useRef, useEffect } from 'react';
import Konva from 'konva';
import { MenuBar } from './components/MenuBar/MenuBar';
import { Toolbar } from './components/Toolbar/Toolbar';
import { BoardCanvas } from './components/Canvas/BoardCanvas';
import { PropertiesPanel } from './components/PropertiesPanel/PropertiesPanel';
import { LayersPanel } from './components/LayersPanel/LayersPanel';
import { PhaseBar } from './components/PhaseBar/PhaseBar';
import { useBoardStore } from './store/boardStore';
import { loadBoardFromUrl } from './utils/shareCode';
import './App.css';

export default function App() {
  const stageRef = useRef<Konva.Stage>(null);
  const { selectedIds, deleteObjects, board, setActivePhase } = useBoardStore();

  // URLからボードを読み込む
  useEffect(() => {
    const urlBoard = loadBoardFromUrl();
    if (urlBoard) {
      useBoardStore.setState({ board: urlBoard, past: [], future: [], selectedIds: [] });
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // キーボードショートカット
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      const isEditing = tag === 'INPUT' || tag === 'TEXTAREA';

      // Delete: 選択オブジェクト削除
      if (!isEditing && (e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
        deleteObjects(selectedIds);
        return;
      }

      // ← →: フェーズ切替
      if (!isEditing && e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = Math.max(0, board.activePhaseIndex - 1);
        setActivePhase(next);
        return;
      }
      if (!isEditing && e.key === 'ArrowRight') {
        e.preventDefault();
        const next = Math.min(board.phases.length - 1, board.activePhaseIndex + 1);
        setActivePhase(next);
        return;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedIds, deleteObjects, board, setActivePhase]);

  return (
    <div className="app">
      <MenuBar stageRef={stageRef} />
      <div className="app-body">
        <Toolbar />
        <div className="canvas-col">
          <main className="canvas-area">
            <BoardCanvas stageRef={stageRef} />
          </main>
          <PhaseBar />
        </div>
        <div className="right-panels">
          <LayersPanel />
          <PropertiesPanel />
        </div>
      </div>
    </div>
  );
}
