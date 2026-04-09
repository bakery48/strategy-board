import { useRef, useEffect } from 'react';
import Konva from 'konva';
import { MenuBar } from './components/MenuBar/MenuBar';
import { Toolbar } from './components/Toolbar/Toolbar';
import { BoardCanvas } from './components/Canvas/BoardCanvas';
import { PropertiesPanel } from './components/PropertiesPanel/PropertiesPanel';
import { LayersPanel } from './components/LayersPanel/LayersPanel';
import { useBoardStore } from './store/boardStore';
import { loadBoardFromUrl } from './utils/shareCode';
import './App.css';

export default function App() {
  const stageRef = useRef<Konva.Stage>(null);
  const { selectedIds, deleteObjects } = useBoardStore();

  // URLからボードを読み込む
  useEffect(() => {
    const urlBoard = loadBoardFromUrl();
    if (urlBoard) {
      useBoardStore.setState({ board: urlBoard, past: [], future: [], selectedIds: [] });
      // URLパラメータを消してクリーンにする
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Deleteキーでオブジェクト削除
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
        deleteObjects(selectedIds);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedIds, deleteObjects]);

  return (
    <div className="app">
      <MenuBar stageRef={stageRef} />
      <div className="app-body">
        <Toolbar />
        <main className="canvas-area">
          <BoardCanvas stageRef={stageRef} />
        </main>
        <div className="right-panels">
          <LayersPanel />
          <PropertiesPanel />
        </div>
      </div>
    </div>
  );
}
