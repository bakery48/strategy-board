import { useCallback } from 'react';
import { Stage, Layer, Circle, Rect, Line, Group, Text } from 'react-konva';
import Konva from 'konva';
import { useBoardStore } from '../../store/boardStore';
import { useRealtimeStore } from '../../store/realtimeStore';
import type { BoardObject } from '../../types';
import { JobIconShape } from './objects/JobIcon';
import { WaymarkShape } from './objects/Waymark';
import { AoeCircleShape, AoeConeShape, AoeRectShape, AoeDonutShape } from './objects/AoeShapes';
import { MarkerShape } from './objects/MarkerShape';
import { ArrowShape } from './objects/ArrowShape';
import { LineShape } from './objects/LineShape';
import { TextShape } from './objects/TextShape';
import { RoleMarkerShape } from './objects/RoleMarker';
import { EnemyMarkerShape } from './objects/EnemyMarker';
import { ImageShape } from './objects/ImageShape';

const CANVAS_SIZE = 600;
const ARENA_RADIUS = 260;

interface Props {
  stageRef: React.RefObject<Konva.Stage | null>;
}

export function BoardCanvas({ stageRef }: Props) {
  const { board, selectedIds, setSelectedIds, updateObject } = useBoardStore();
  const { peers, connected, sendCursor } = useRealtimeStore();

  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) setSelectedIds([]);
  }, [setSelectedIds]);

  const handleMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!connected) return;
    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (pos) sendCursor(pos.x, pos.y);
  }, [connected, sendCursor]);

  function renderObject(obj: BoardObject) {
    const isSelected = selectedIds.includes(obj.id);
    const onSelect = () => setSelectedIds([obj.id]);

    switch (obj.type) {
      case 'job':         return <JobIconShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'waymark':     return <WaymarkShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'aoe_circle':  return <AoeCircleShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'aoe_cone':    return <AoeConeShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'aoe_rect':    return <AoeRectShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'aoe_donut':   return <AoeDonutShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'marker':      return <MarkerShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'arrow':       return <ArrowShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'line':        return <LineShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'text':        return <TextShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'role_marker': return <RoleMarkerShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'enemy':       return <EnemyMarkerShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
      case 'image':       return <ImageShape key={obj.id} obj={obj} isSelected={isSelected} onSelect={onSelect} onChange={(p) => updateObject(obj.id, p)} />;
    }
  }

  const center = CANVAS_SIZE / 2;
  const arenaType = board.arenaType ?? 'circle';
  const canvasBg = board.canvasBgColor ?? '#1a1a2e';
  const arenaFill = board.arenaColor ?? '#2a2a3e';

  return (
    <Stage
      ref={stageRef}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      style={{ background: canvasBg, cursor: 'default' }}
      onClick={handleStageClick}
      onMouseMove={handleMouseMove}
    >
      {/* アリーナ背景 */}
      <Layer>
        {arenaType === 'circle' && (
          <>
            <Circle x={center} y={center} radius={ARENA_RADIUS} fill={arenaFill} stroke="#555577" strokeWidth={3} />
            <Line points={[center, center - ARENA_RADIUS, center, center + ARENA_RADIUS]} stroke="#44446655" strokeWidth={1} />
            <Line points={[center - ARENA_RADIUS, center, center + ARENA_RADIUS, center]} stroke="#44446655" strokeWidth={1} />
            <Line points={[center - ARENA_RADIUS * 0.707, center - ARENA_RADIUS * 0.707, center + ARENA_RADIUS * 0.707, center + ARENA_RADIUS * 0.707]} stroke="#44446633" strokeWidth={1} />
            <Line points={[center + ARENA_RADIUS * 0.707, center - ARENA_RADIUS * 0.707, center - ARENA_RADIUS * 0.707, center + ARENA_RADIUS * 0.707]} stroke="#44446633" strokeWidth={1} />
            <Circle x={center} y={center} radius={4} fill="#666688" />
          </>
        )}
        {arenaType === 'square' && (
          <>
            <Rect x={center - ARENA_RADIUS} y={center - ARENA_RADIUS} width={ARENA_RADIUS * 2} height={ARENA_RADIUS * 2} fill={arenaFill} stroke="#555577" strokeWidth={3} />
            <Line points={[center, center - ARENA_RADIUS, center, center + ARENA_RADIUS]} stroke="#44446655" strokeWidth={1} />
            <Line points={[center - ARENA_RADIUS, center, center + ARENA_RADIUS, center]} stroke="#44446655" strokeWidth={1} />
            <Line points={[center - ARENA_RADIUS, center - ARENA_RADIUS, center + ARENA_RADIUS, center + ARENA_RADIUS]} stroke="#44446633" strokeWidth={1} />
            <Line points={[center + ARENA_RADIUS, center - ARENA_RADIUS, center - ARENA_RADIUS, center + ARENA_RADIUS]} stroke="#44446633" strokeWidth={1} />
            <Circle x={center} y={center} radius={4} fill="#666688" />
          </>
        )}
      </Layer>

      {/* オブジェクトレイヤー */}
      <Layer>
        {board.phases[board.activePhaseIndex]?.objects.map(renderObject)}
      </Layer>

      {/* ピアカーソルレイヤー */}
      <Layer listening={false}>
        {peers.filter((p) => p.cursor).map((peer) => (
          <Group key={peer.id} x={peer.cursor!.x} y={peer.cursor!.y}>
            <Line
              points={[0, 0, 0, 14, 10, 10]}
              closed
              fill={peer.color}
              stroke="#fff"
              strokeWidth={1}
            />
            <Text
              text={peer.name}
              x={12}
              y={2}
              fontSize={11}
              fill="#fff"
              shadowColor={peer.color}
              shadowBlur={4}
              shadowOpacity={0.8}
            />
          </Group>
        ))}
      </Layer>
    </Stage>
  );
}
