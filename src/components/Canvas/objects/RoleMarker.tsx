import { Group, Line, Text, Transformer } from 'react-konva';
import { useEffect, useRef } from 'react';
import Konva from 'konva';
import type { RoleMarkerObject, RoleLabel } from '../../../types';

interface Props {
  obj: RoleMarkerObject;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<RoleMarkerObject>) => void;
}

const ROLE_COLORS: Record<RoleLabel, string> = {
  MT: '#4477ff', ST: '#4477ff', T: '#4477ff',
  H1: '#44bb44', H2: '#44bb44', H: '#44bb44',
  D1: '#cc4444', D2: '#cc4444', D3: '#cc4444', D4: '#cc4444', D: '#cc4444',
};

export function RoleMarkerShape({ obj, isSelected, onSelect, onChange }: Props) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const r = obj.size / 2;
  const color = ROLE_COLORS[obj.role] ?? '#888888';
  const w = r * 0.72;  // half-width at shoulder

  // Home plate shape (like baseball home plate, pointed at top):
  // top point → upper-right shoulder → lower-right → lower-left → upper-left shoulder
  const platePoints = [
    0, -r,        // top point
    w, -r * 0.1,  // upper right
    w, r,         // lower right
    -w, r,        // lower left
    -w, -r * 0.1, // upper left
  ];

  const fontSize = Math.max(8, r * 0.65);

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
        <Line points={platePoints} closed fill={color} stroke="#ffffff" strokeWidth={2} />
        <Text
          text={obj.role}
          fontSize={fontSize}
          fill="#ffffff"
          fontStyle="bold"
          align="center"
          verticalAlign="middle"
          width={w * 2}
          height={r * 1.1}
          offsetX={w}
          offsetY={r * 0.55}
        />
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
