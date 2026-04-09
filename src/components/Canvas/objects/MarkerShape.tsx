import { Group, Circle, Text, Transformer } from 'react-konva';
import { useEffect, useRef } from 'react';
import Konva from 'konva';
import type { MarkerObject } from '../../../types';

interface Props {
  obj: MarkerObject;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<MarkerObject>) => void;
}

const MARKER_SYMBOLS: Record<string, string> = {
  stack: '●',
  spread: '✦',
  target: '◎',
  ignore: '✕',
};

export function MarkerShape({ obj, isSelected, onSelect, onChange }: Props) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const r = obj.size / 2;

  return (
    <>
      <Group
        ref={groupRef}
        x={obj.x} y={obj.y} rotation={obj.rotation} opacity={obj.opacity}
        draggable={!obj.locked}
        onClick={onSelect} onTap={onSelect}
        onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
        onTransformEnd={() => {
          const n = groupRef.current!;
          onChange({ x: n.x(), y: n.y(), rotation: n.rotation(), size: obj.size * n.scaleX() });
          n.scaleX(1); n.scaleY(1);
        }}
      >
        <Circle radius={r} fill="transparent" stroke={obj.color} strokeWidth={2} />
        <Text
          text={MARKER_SYMBOLS[obj.kind]}
          fontSize={r}
          fill={obj.color}
          align="center"
          verticalAlign="middle"
          width={obj.size}
          height={obj.size}
          offsetX={r}
          offsetY={r}
        />
      </Group>
      {isSelected && (
        <Transformer ref={trRef} rotateEnabled keepRatio
          enabledAnchors={['top-left','top-right','bottom-left','bottom-right']} />
      )}
    </>
  );
}
