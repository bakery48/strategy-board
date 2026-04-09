import { Arrow, Transformer } from 'react-konva';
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
  const arrowRef = useRef<Konva.Arrow>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && arrowRef.current) {
      trRef.current.nodes([arrowRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      <Arrow
        ref={arrowRef}
        points={[obj.x, obj.y, obj.endX, obj.endY]}
        stroke={obj.color}
        strokeWidth={obj.strokeWidth}
        fill={obj.color}
        pointerLength={12}
        pointerWidth={10}
        opacity={obj.opacity}
        draggable={!obj.locked}
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => {
          const dx = e.target.x();
          const dy = e.target.y();
          onChange({ x: obj.x + dx, y: obj.y + dy, endX: obj.endX + dx, endY: obj.endY + dy });
          e.target.position({ x: 0, y: 0 });
        }}
      />
      {isSelected && (
        <Transformer ref={trRef} rotateEnabled />
      )}
    </>
  );
}
