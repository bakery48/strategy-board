import { useState, useEffect } from 'react';
import { useRealtimeStore } from '../../store/realtimeStore';
import { setRealtimeCallbacks } from '../../store/boardStore';
import './CollabBar.css';

function randomRoomId() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function CollabBar() {
  const { connected, roomId, myName, peers, join, leave, syncBoard, syncPhase, setMyName } = useRealtimeStore();
  const [inputRoom, setInputRoom] = useState('');
  const [inputName, setInputName] = useState(myName);
  const [showPanel, setShowPanel] = useState(false);
  const [copied, setCopied] = useState(false);

  // boardStore → socket へのコールバック登録
  useEffect(() => {
    setRealtimeCallbacks(
      (board) => syncBoard(board),
      (index) => syncPhase(index),
    );
  }, [syncBoard, syncPhase]);

  const handleJoin = (rid: string) => {
    const name = inputName.trim() || 'プレイヤー';
    setMyName(name);
    join(rid, name);
    setShowPanel(false);
  };

  const handleNewRoom = () => {
    const rid = randomRoomId();
    setInputRoom(rid);
    handleJoin(rid);
  };

  const copyRoomUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${roomId}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // URLに?room=XXXXがある場合は自動参加
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rid = params.get('room');
    if (rid && !connected) {
      setInputRoom(rid);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  return (
    <div className="collab-bar">
      {connected ? (
        <>
          <span className="collab-status connected">● 接続中</span>
          <span className="collab-room">ルーム: <strong>{roomId}</strong></span>

          <div className="collab-peers">
            {peers.map((p) => (
              <span key={p.id} className="peer-badge" style={{ background: p.color }} title={p.name}>
                {p.name.slice(0, 2)}
              </span>
            ))}
          </div>

          <button onClick={copyRoomUrl} className={copied ? 'btn-copied' : ''}>
            {copied ? '✓ コピー済み' : '🔗 URL共有'}
          </button>
          <button onClick={leave}>退出</button>
        </>
      ) : (
        <>
          <span className="collab-status">○ オフライン</span>
          <button onClick={() => setShowPanel(!showPanel)}>コラボ参加</button>
        </>
      )}

      {showPanel && !connected && (
        <div className="collab-panel">
          <label>
            名前
            <input
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              placeholder="プレイヤー名"
              maxLength={16}
            />
          </label>
          <label>
            ルームID
            <div className="collab-room-row">
              <input
                value={inputRoom}
                onChange={(e) => setInputRoom(e.target.value.toUpperCase())}
                placeholder="XXXXXX"
                maxLength={8}
              />
              <button onClick={() => handleJoin(inputRoom)} disabled={!inputRoom.trim()}>
                参加
              </button>
            </div>
          </label>
          <button className="btn-new-room" onClick={handleNewRoom}>
            ＋ 新規ルームを作成して参加
          </button>
        </div>
      )}
    </div>
  );
}
