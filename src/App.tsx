import { useRef } from 'react';
import Konva from 'konva';
import { MenuBar } from './components/MenuBar/MenuBar';
import { Toolbar } from './components/Toolbar/Toolbar';
import { BoardCanvas } from './components/Canvas/BoardCanvas';
import { PropertiesPanel } from './components/PropertiesPanel/PropertiesPanel';
import './App.css';

export default function App() {
  const stageRef = useRef<Konva.Stage>(null);

  return (
    <div className="app">
      <MenuBar stageRef={stageRef} />
      <div className="app-body">
        <Toolbar />
        <main className="canvas-area">
          <BoardCanvas stageRef={stageRef} />
        </main>
        <PropertiesPanel />
      </div>
    </div>
  );
}
