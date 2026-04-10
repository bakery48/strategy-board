import { Group, Circle, Line, Transformer } from 'react-konva';
import { useEffect, useRef } from 'react';
import Konva from 'konva';
import type { EnemyObject } from '../../../types';

interface Props {
  obj: EnemyObject;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<EnemyObject>) => void;
}

export function EnemyMarkerShape({ obj, isSelected, onSelect, onChange }: Props) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const r = obj.size / 2;
  const x0 = r * 0.55;

  return (
    <>
      <Group
        ref={groupRef}
        x={obj.x}
        y={obj.y}
        rotation={obj.rotation}
        opacity={obj.opacity}
        draggable={!obj.locked}
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
        onTransformEnd={() => {
          const node = groupRef.current!;
          onChange({
            x: node.x(),
            y: node.y(),
            rotation: node.rotation(),
            size: obj.size * node.scaleX(),
          });
          node.scaleX(1);
          node.scaleY(1);
        }}
      >
        <Circle radius={r} fill={obj.color} stroke="#ffffff" strokeWidth={2} />
        {/* X mark */}
        <Line points={[-x0, -x0, x0, x0]} stroke="#ffffff" strokeWidth={Math.max(2, r * 0.15)} lineCap="round" />
        <Line points={[x0, -x0, -x0, x0]} stroke="#ffffff" strokeWidth={Math.max(2, r * 0.15)} lineCap="round" />
      </Group>
      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          keepRatio
        />
      )}
    </>
  );
}
