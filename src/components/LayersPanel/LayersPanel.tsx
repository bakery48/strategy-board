import { useBoardStore } from '../../store/boardStore';
import type { BoardObject } from '../../types';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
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
  line: '直線',
  text: 'テキスト',
  role_marker: 'ロール',
  enemy: '敵',
  image: '画像',
};

function objectLabel(obj: BoardObject): string {
  if (obj.type === 'job') return obj.job;
  if (obj.type === 'waymark') return `WM ${obj.waymark}`;
  if (obj.type === 'text') return obj.text.slice(0, 12) || 'テキスト';
  if (obj.type === 'role_marker') return obj.role;
  if (obj.type === 'image') return '画像';
  return TYPE_LABEL[obj.type];
}

interface SortableItemProps {
  obj: BoardObject;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

function SortableLayerItem({ obj, isSelected, onSelect, onDelete }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: obj.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`layer-item ${isSelected ? 'selected' : ''} ${obj.locked ? 'locked' : ''}`}
      onClick={() => onSelect(obj.id)}
    >
      <span className="layer-drag-handle" {...attributes} {...listeners}>⠿</span>
      <span className="layer-type">{TYPE_LABEL[obj.type]}</span>
      <span className="layer-label">{objectLabel(obj)}</span>
      <div className="layer-actions">
        <button
          title="削除"
          className="layer-delete"
          onClick={(e) => { e.stopPropagation(); onDelete(obj.id); }}
        >✕</button>
      </div>
    </div>
  );
}

export function LayersPanel() {
  const { board, selectedIds, setSelectedIds, deleteObjects, reorderObjects } = useBoardStore();

  const currentPhase = board.phases[board.activePhaseIndex];
  // 上が前面になるよう逆順表示
  const reversed = currentPhase ? [...currentPhase.objects].reverse() : [];

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const n = currentPhase?.objects.length ?? 0;
    const oldVis = reversed.findIndex((o) => o.id === active.id);
    const newVis = reversed.findIndex((o) => o.id === over.id);

    // Convert visual indices (reversed) to store indices
    const storeFrom = n - 1 - oldVis;
    const storeTo = n - 1 - newVis;
    reorderObjects(storeFrom, storeTo);
  };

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
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={reversed.map((o) => o.id)} strategy={verticalListSortingStrategy}>
            {reversed.map((obj) => (
              <SortableLayerItem
                key={obj.id}
                obj={obj}
                isSelected={selectedIds.includes(obj.id)}
                onSelect={(id) => setSelectedIds([id])}
                onDelete={(id) => deleteObjects([id])}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
