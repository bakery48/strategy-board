import { Group, Circle, Rect, Text, Transformer } from 'react-konva';
import { useEffect, useRef } from 'react';
import Konva from 'konva';
import type { WaymarkObject } from '../../../types';

interface Props {
  obj: WaymarkObject;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<WaymarkObject>) => void;
}

const WAYMARK_COLORS: Record<string, string> = {
  A: '#ff4444', B: '#ffaa00', C: '#44aaff', D: '#aa44ff',
  '1': '#ff4444', '2': '#ffaa00', '3': '#44aaff', '4': '#aa44ff',
};

export function WaymarkShape({ obj, isSelected, onSelect, onChange }: Props) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const r = obj.size / 2;
  const color = WAYMARK_COLORS[obj.waymark] ?? '#ffffff';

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
        {/^[1234]$/.test(obj.waymark) ? (
          <Rect
            x={-r} y={-r}
            width={obj.size} height={obj.size}
            fill={color} stroke="#ffffff" strokeWidth={2}
            cornerRadius={4}
          />
        ) : (
          <Circle radius={r} fill={color} stroke="#ffffff" strokeWidth={2} />
        )}
        <Text
          text={obj.waymark}
          fontSize={r}
          fill="#ffffff"
          fontStyle="bold"
          align="center"
          verticalAlign="middle"
          width={obj.size}
          height={obj.size}
          offsetX={r}
          offsetY={r}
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
