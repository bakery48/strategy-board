import { useState, useRef } from 'react';
import { useBoardStore } from '../../store/boardStore';
import './PhaseBar.css';

export function PhaseBar() {
  const { board, addPhase, removePhase, setActivePhase, renamePhase, duplicatePhase, movePhase } = useBoardStore();
  const { phases, activePhaseIndex } = board;

  const [renamingIndex, setRenamingIndex] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const renameRef = useRef<HTMLInputElement>(null);
  const [contextMenu, setContextMenu] = useState<{ index: number; x: number; y: number } | null>(null);

  const startRename = (index: number) => {
    setRenamingIndex(index);
    setRenameValue(phases[index].name);
    setContextMenu(null);
    setTimeout(() => renameRef.current?.select(), 10);
  };

  const commitRename = () => {
    if (renamingIndex !== null && renameValue.trim()) {
      renamePhase(renamingIndex, renameValue.trim());
    }
    setRenamingIndex(null);
  };

  const handleContextMenu = (e: React.MouseEvent, index: number) => {
    e.preventDefault();
    setContextMenu({ index, x: e.clientX, y: e.clientY });
  };

  const closeContext = () => setContextMenu(null);

  return (
    <div className="phase-bar" onClick={closeContext}>
      <div className="phase-bar-label">フェーズ</div>

      <div className="phase-tabs">
        {phases.map((phase, index) => (
          <div
            key={phase.id}
            className={`phase-tab ${index === activePhaseIndex ? 'active' : ''}`}
            onClick={() => setActivePhase(index)}
            onContextMenu={(e) => handleContextMenu(e, index)}
          >
            {renamingIndex === index ? (
              <input
                ref={renameRef}
                className="phase-rename-input"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') commitRename();
                  if (e.key === 'Escape') setRenamingIndex(null);
                }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <>
                <span className="phase-index">{index + 1}</span>
                <span className="phase-name">{phase.name}</span>
                {phases.length > 1 && (
                  <button
                    className="phase-close"
                    onClick={(e) => { e.stopPropagation(); removePhase(index); }}
                    title="削除"
                  >✕</button>
                )}
              </>
            )}
          </div>
        ))}

        <button className="phase-add" onClick={addPhase} title="フェーズを追加">
          ＋ 追加
        </button>
      </div>

      <div className="phase-nav">
        <button
          disabled={activePhaseIndex === 0}
          onClick={() => setActivePhase(activePhaseIndex - 1)}
          title="前のフェーズ (←)"
        >◀</button>
        <span className="phase-counter">{activePhaseIndex + 1} / {phases.length}</span>
        <button
          disabled={activePhaseIndex === phases.length - 1}
          onClick={() => setActivePhase(activePhaseIndex + 1)}
          title="次のフェーズ (→)"
        >▶</button>
      </div>

      {contextMenu && (
        <div
          className="phase-context-menu"
          style={{
            left: Math.min(contextMenu.x, window.innerWidth - 160),
            top: contextMenu.y > window.innerHeight - 220
              ? contextMenu.y - 220
              : contextMenu.y,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={() => startRename(contextMenu.index)}>リネーム</button>
          <button onClick={() => { duplicatePhase(contextMenu.index); closeContext(); }}>複製</button>
          <button
            onClick={() => { movePhase(contextMenu.index, contextMenu.index - 1); closeContext(); }}
            disabled={contextMenu.index === 0}
          >左へ移動</button>
          <button
            onClick={() => { movePhase(contextMenu.index, contextMenu.index + 1); closeContext(); }}
            disabled={contextMenu.index === phases.length - 1}
          >右へ移動</button>
          <hr />
          <button
            className="ctx-danger"
            disabled={phases.length <= 1}
            onClick={() => { removePhase(contextMenu.index); closeContext(); }}
          >削除</button>
        </div>
      )}
    </div>
  );
}
