import { useBoardStore } from '../../store/boardStore';
import type { BoardObject, JobObject, WaymarkObject, AoeCircleObject, AoeConeObject, AoeRectObject, AoeDonutObject, MarkerObject, ArrowObject, LineObject, TextObject, RoleMarkerObject, EnemyObject, ImageObject } from '../../types';
import './PropertiesPanel.css';

export function PropertiesPanel() {
  const { board, selectedIds, updateObject, deleteObjects, duplicateObjects, moveObjectLayer } = useBoardStore();

  if (selectedIds.length === 0) {
    return (
      <div className="props-panel">
        <p className="props-hint">オブジェクトを選択してください</p>
      </div>
    );
  }

  if (selectedIds.length > 1) {
    return (
      <div className="props-panel">
        <p className="props-hint">{selectedIds.length} 個選択中</p>
        <div className="props-header">
          <button onClick={() => duplicateObjects(selectedIds)}>複製</button>
          <button className="btn-danger" onClick={() => deleteObjects(selectedIds)}>削除</button>
        </div>
      </div>
    );
  }

  const currentObjects = board.phases[board.activePhaseIndex]?.objects ?? [];
  const obj = currentObjects.find((o: BoardObject) => o.id === selectedIds[0]);
  if (!obj) return null;

  const update = (patch: Partial<BoardObject>) => updateObject(obj.id, patch);

  return (
    <div className="props-panel">
      <div className="props-header">
        <span className="props-type">{obj.type}</span>
        <button onClick={() => duplicateObjects([obj.id])}>複製</button>
        <button className="btn-danger" onClick={() => deleteObjects([obj.id])}>削除</button>
      </div>

      <label>
        X <input type="number" value={Math.round(obj.x)} onChange={(e) => update({ x: +e.target.value })} />
      </label>
      <label>
        Y <input type="number" value={Math.round(obj.y)} onChange={(e) => update({ y: +e.target.value })} />
      </label>
      <label>
        回転 <input type="number" value={Math.round(obj.rotation)} step={5} onChange={(e) => update({ rotation: +e.target.value })} />
      </label>
      <label>
        不透明度
        <input type="range" min={0} max={1} step={0.05} value={obj.opacity}
          onChange={(e) => update({ opacity: +e.target.value })} />
        <span>{Math.round(obj.opacity * 100)}%</span>
      </label>

      {obj.type === 'job' && <JobProps obj={obj} update={update} />}
      {obj.type === 'waymark' && <WaymarkProps obj={obj} update={update} />}
      {obj.type === 'aoe_circle' && <AoeCircleProps obj={obj} update={update} />}
      {obj.type === 'aoe_cone' && <AoeConeProps obj={obj} update={update} />}
      {obj.type === 'aoe_rect' && <AoeRectProps obj={obj} update={update} />}
      {obj.type === 'aoe_donut' && <AoeDonutProps obj={obj} update={update} />}
      {obj.type === 'marker' && <MarkerProps obj={obj} update={update} />}
      {obj.type === 'arrow' && <ArrowLineProps obj={obj} update={update} />}
      {obj.type === 'line' && <ArrowLineProps obj={obj} update={update} />}
      {obj.type === 'text' && <TextProps obj={obj} update={update} />}
      {obj.type === 'role_marker' && <RoleMarkerProps obj={obj} update={update} />}
      {obj.type === 'enemy' && <EnemyProps obj={obj} update={update} />}
      {obj.type === 'image' && <ImageProps obj={obj} update={update} />}

      <div className="props-layer-btns">
        <span>レイヤー</span>
        <button onClick={() => moveObjectLayer(obj.id, 'top')}>最前面</button>
        <button onClick={() => moveObjectLayer(obj.id, 'up')}>前へ</button>
        <button onClick={() => moveObjectLayer(obj.id, 'down')}>後へ</button>
        <button onClick={() => moveObjectLayer(obj.id, 'bottom')}>最背面</button>
      </div>

      <label className="props-lock">
        <input type="checkbox" checked={obj.locked} onChange={(e) => update({ locked: e.target.checked })} />
        ロック
      </label>
    </div>
  );
}

function JobProps({ obj, update }: { obj: JobObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>サイズ <input type="number" min={16} max={128} value={obj.size} onChange={(e) => update({ size: +e.target.value })} /></label>
      <label>ラベル <input type="text" value={obj.label} onChange={(e) => update({ label: e.target.value })} /></label>
      <label>ラベル色 <input type="color" value={obj.labelColor} onChange={(e) => update({ labelColor: e.target.value })} /></label>
    </>
  );
}

function WaymarkProps({ obj, update }: { obj: WaymarkObject; update: (p: Partial<BoardObject>) => void }) {
  return <label>サイズ <input type="number" min={16} max={128} value={obj.size} onChange={(e) => update({ size: +e.target.value })} /></label>;
}

function AoeCircleProps({ obj, update }: { obj: AoeCircleObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>半径 <input type="number" min={10} value={obj.radius} onChange={(e) => update({ radius: +e.target.value })} /></label>
      <label>塗りつぶし色 <input type="color" value={obj.color.slice(0, 7)} onChange={(e) => update({ color: e.target.value + obj.color.slice(7) })} /></label>
      <label>枠線色 <input type="color" value={obj.strokeColor} onChange={(e) => update({ strokeColor: e.target.value })} /></label>
    </>
  );
}

function AoeConeProps({ obj, update }: { obj: AoeConeObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>半径 <input type="number" min={10} value={obj.radius} onChange={(e) => update({ radius: +e.target.value })} /></label>
      <label>角度 <input type="number" min={1} max={360} value={obj.angle} onChange={(e) => update({ angle: +e.target.value })} /></label>
      <label>塗りつぶし色 <input type="color" value={obj.color.slice(0, 7)} onChange={(e) => update({ color: e.target.value + obj.color.slice(7) })} /></label>
      <label>枠線色 <input type="color" value={obj.strokeColor} onChange={(e) => update({ strokeColor: e.target.value })} /></label>
    </>
  );
}

function AoeRectProps({ obj, update }: { obj: AoeRectObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>幅 <input type="number" min={10} value={obj.width} onChange={(e) => update({ width: +e.target.value })} /></label>
      <label>高さ <input type="number" min={10} value={obj.height} onChange={(e) => update({ height: +e.target.value })} /></label>
      <label>塗りつぶし色 <input type="color" value={obj.color.slice(0, 7)} onChange={(e) => update({ color: e.target.value + obj.color.slice(7) })} /></label>
      <label>枠線色 <input type="color" value={obj.strokeColor} onChange={(e) => update({ strokeColor: e.target.value })} /></label>
    </>
  );
}

function AoeDonutProps({ obj, update }: { obj: AoeDonutObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>内径 <input type="number" min={10} value={obj.innerRadius} onChange={(e) => update({ innerRadius: +e.target.value })} /></label>
      <label>外径 <input type="number" min={10} value={obj.outerRadius} onChange={(e) => update({ outerRadius: +e.target.value })} /></label>
      <label>塗りつぶし色 <input type="color" value={obj.color.slice(0, 7)} onChange={(e) => update({ color: e.target.value + obj.color.slice(7) })} /></label>
      <label>枠線色 <input type="color" value={obj.strokeColor} onChange={(e) => update({ strokeColor: e.target.value })} /></label>
    </>
  );
}

function MarkerProps({ obj, update }: { obj: MarkerObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>サイズ <input type="number" min={16} value={obj.size} onChange={(e) => update({ size: +e.target.value })} /></label>
      <label>色 <input type="color" value={obj.color} onChange={(e) => update({ color: e.target.value })} /></label>
    </>
  );
}

function ArrowLineProps({ obj, update }: { obj: ArrowObject | LineObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>終点X <input type="number" value={Math.round(obj.endX)} onChange={(e) => update({ endX: +e.target.value })} /></label>
      <label>終点Y <input type="number" value={Math.round(obj.endY)} onChange={(e) => update({ endY: +e.target.value })} /></label>
      <label>太さ <input type="number" min={1} max={20} value={obj.strokeWidth} onChange={(e) => update({ strokeWidth: +e.target.value })} /></label>
      <label>色 <input type="color" value={obj.color} onChange={(e) => update({ color: e.target.value })} /></label>
    </>
  );
}

function TextProps({ obj, update }: { obj: TextObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>テキスト
        <textarea value={obj.text} rows={4} onChange={(e) => update({ text: e.target.value })} />
      </label>
      <label>フォントサイズ <input type="number" min={8} max={120} value={obj.fontSize} onChange={(e) => update({ fontSize: +e.target.value })} /></label>
      <label>色 <input type="color" value={obj.color} onChange={(e) => update({ color: e.target.value })} /></label>
      <label className="props-lock">
        <input type="checkbox" checked={obj.bold} onChange={(e) => update({ bold: e.target.checked })} />
        太字
      </label>
    </>
  );
}

function RoleMarkerProps({ obj, update }: { obj: RoleMarkerObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <label>サイズ <input type="number" min={16} max={128} value={obj.size} onChange={(e) => update({ size: +e.target.value })} /></label>
  );
}

function EnemyProps({ obj, update }: { obj: EnemyObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>サイズ <input type="number" min={24} max={200} value={obj.size} onChange={(e) => update({ size: +e.target.value })} /></label>
      <label>色 <input type="color" value={obj.color} onChange={(e) => update({ color: e.target.value })} /></label>
    </>
  );
}

function ImageProps({ obj, update }: { obj: ImageObject; update: (p: Partial<BoardObject>) => void }) {
  return (
    <>
      <label>幅 <input type="number" min={10} value={Math.round(obj.width)} onChange={(e) => update({ width: +e.target.value })} /></label>
      <label>高さ <input type="number" min={10} value={Math.round(obj.height)} onChange={(e) => update({ height: +e.target.value })} /></label>
    </>
  );
}
