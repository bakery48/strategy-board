import { Arrow, Group, Transformer } from 'react-konva';
import { useEffect, useRef } from 'react';
import Konva from 'konva';
import type { ArrowObject } from '../../../types';

interface Props {
  obj: ArrowObject;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<ArrowObject>) => void;
}

export function ArrowShape({ obj, isSelected, onSelect, onChange }: Props) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const dx = obj.endX - obj.x;
  const dy = obj.endY - obj.y;

  return (
    <>
      <Group
        ref={groupRef}
        x={obj.x}
        y={obj.y}
        opacity={obj.opacity}
        draggable={!obj.locked}
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => {
          const nx = e.target.x();
          const ny = e.target.y();
          onChange({ x: nx, y: ny, endX: nx + dx, endY: ny + dy });
        }}
        onTransformEnd={() => {
          const node = groupRef.current!;
          const sx = node.scaleX();
          const sy = node.scaleY();
          const rotRad = (node.rotation() * Math.PI) / 180;
          const nx = node.x();
          const ny = node.y();
          // Bake scale + rotation into the endpoint
          const newDx = dx * sx * Math.cos(rotRad) - dy * sy * Math.sin(rotRad);
          const newDy = dx * sx * Math.sin(rotRad) + dy * sy * Math.cos(rotRad);
          onChange({ x: nx, y: ny, endX: nx + newDx, endY: ny + newDy });
          node.scaleX(1);
          node.scaleY(1);
          node.rotation(0);
        }}
      >
        <Arrow
          points={[0, 0, dx, dy]}
          stroke={obj.color}
          strokeWidth={obj.strokeWidth}
          fill={obj.color}
          pointerLength={12}
          pointerWidth={10}
        />
      </Group>
      {isSelected && (
        <Transformer ref={trRef} rotateEnabled keepRatio={false} />
      )}
    </>
  );
}
