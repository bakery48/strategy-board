import { useBoardStore } from '../../store/boardStore';
import type { BoardObject } from '../../types';
import './LayersPanel.css';

const TYPE_LABEL: Record<BoardObject['type'], string> = {
  job: 'ジョブ',
  waymark: 'ウェイマーク',
  aoe_circle: 'AoE 円',
  aoe_cone: 'AoE 扇',
  aoe_rect: 'AoE 矩形',
  aoe_donut: 'AoE ドーナツ',
  marker: 'マーカー',
  arrow: '矢印',
  text: 'テキスト',
};

function objectLabel(obj: BoardObject): string {
  if (obj.type === 'job') return obj.job;
  if (obj.type === 'waymark') return `WM ${obj.waymark}`;
  if (obj.type === 'text') return obj.text.slice(0, 12) || 'テキスト';
  return TYPE_LABEL[obj.type];
}

export function LayersPanel() {
  const { board, selectedIds, setSelectedIds, deleteObjects, moveObjectLayer } = useBoardStore();

  const currentPhase = board.phases[board.activePhaseIndex];
  // 上が前面になるよう逆順表示
  const reversed = currentPhase ? [...currentPhase.objects].reverse() : [];

  return (
    <div className="layers-panel">
      <div className="layers-header">
        <span>オブジェクト一覧</span>
        <span className="layers-count">{currentPhase?.objects.length ?? 0}</span>
      </div>
      <div className="layers-list">
        {reversed.length === 0 && (
          <p className="layers-empty">オブジェクトなし</p>
        )}
        {reversed.map((obj) => {
          const isSelected = selectedIds.includes(obj.id);
          return (
            <div
              key={obj.id}
              className={`layer-item ${isSelected ? 'selected' : ''} ${obj.locked ? 'locked' : ''}`}
              onClick={() => setSelectedIds([obj.id])}
            >
              <span className="layer-type">{TYPE_LABEL[obj.type]}</span>
              <span className="layer-label">{objectLabel(obj)}</span>
              <div className="layer-actions">
                <button
                  title="前面へ"
                  onClick={(e) => { e.stopPropagation(); moveObjectLayer(obj.id, 'up'); }}
                >▲</button>
                <button
                  title="背面へ"
                  onClick={(e) => { e.stopPropagation(); moveObjectLayer(obj.id, 'down'); }}
                >▼</button>
                <button
                  title="削除"
                  className="layer-delete"
                  onClick={(e) => { e.stopPropagation(); deleteObjects([obj.id]); }}
                >✕</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
