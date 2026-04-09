import { useRef, useEffect, useState } from 'react';
import Konva from 'konva';
import { useBoardStore } from '../../store/boardStore';
import { buildShareUrl } from '../../utils/shareCode';
import { CollabBar } from '../CollabBar/CollabBar';
import './MenuBar.css';

interface Props {
  stageRef: React.RefObject<Konva.Stage | null>;
}

export function MenuBar({ stageRef }: Props) {
  const {
    board, savedBoards,
    newBoard, saveBoard, loadBoard, deleteBoard, renameBoard,
    undo, redo, loadSavedBoards,
    past, future,
  } = useBoardStore();

  const [showBoards, setShowBoards] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [shareCopied, setShareCopied] = useState(false);
  const renameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadSavedBoards();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') { e.preventDefault(); undo(); }
        if (e.key === 'y') { e.preventDefault(); redo(); }
        if (e.key === 's') { e.preventDefault(); saveBoard(); }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, saveBoard]);

  const handleExportPng = () => {
    if (!stageRef.current) return;
    const uri = stageRef.current.toDataURL({ pixelRatio: 2 });
    const a = document.createElement('a');
    a.href = uri;
    a.download = `${board.name}.png`;
    a.click();
  };

  const handleExportJson = () => {
    const json = JSON.stringify(board, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${board.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShareUrl = async () => {
    const url = buildShareUrl(board);
    await navigator.clipboard.writeText(url);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        loadBoard(data.id);
      } catch {
        alert('ファイルの読み込みに失敗しました');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const startRename = () => {
    setRenameValue(board.name);
    setIsRenaming(true);
    setTimeout(() => renameRef.current?.select(), 10);
  };

  const commitRename = () => {
    if (renameValue.trim()) renameBoard(renameValue.trim());
    setIsRenaming(false);
  };

  return (
    <div className="menubar">
      <div className="menubar-left">
        <span className="menubar-logo">FF14 StratBoard</span>

        {isRenaming ? (
          <input
            ref={renameRef}
            className="board-name-input"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setIsRenaming(false); }}
          />
        ) : (
          <button className="board-name-btn" onClick={startRename} title="クリックでリネーム">
            {board.name}
          </button>
        )}
      </div>

      <div className="menubar-center">
        <button onClick={undo} disabled={past.length === 0} title="Ctrl+Z">↩ 元に戻す</button>
        <button onClick={redo} disabled={future.length === 0} title="Ctrl+Y">↪ やり直し</button>
      </div>

      <div className="menubar-right">
        <button onClick={newBoard}>新規</button>
        <button onClick={() => { saveBoard(); }} title="Ctrl+S">保存</button>

        <div className="dropdown-wrapper">
          <button onClick={() => setShowBoards(!showBoards)}>
            読み込み ({savedBoards.length})
          </button>
          {showBoards && (
            <div className="dropdown">
              {savedBoards.length === 0 && <p className="dropdown-empty">保存済みボードなし</p>}
              {savedBoards.map((b) => (
                <div key={b.id} className="dropdown-item">
                  <button className="dropdown-load" onClick={() => { loadBoard(b.id); setShowBoards(false); }}>
                    {b.name}
                  </button>
                  <button className="dropdown-delete" onClick={() => deleteBoard(b.id)}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button onClick={handleShareUrl} className={shareCopied ? 'btn-copied' : ''}>
          {shareCopied ? '✓ コピー済み' : '🔗 URL共有'}
        </button>
        <button onClick={handleExportPng}>PNG保存</button>
        <button onClick={handleExportJson}>JSON出力</button>
        <label className="btn-file">
          JSON読込
          <input type="file" accept=".json" onChange={handleImportJson} hidden />
        </label>
      </div>

      <CollabBar />
    </div>
  );
}
