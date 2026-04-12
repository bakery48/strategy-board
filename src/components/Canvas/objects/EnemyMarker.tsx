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
  const sw = Math.max(1.5, r * 0.1); // stroke width for face lines

  // Monster face design:
  // - circle head with user color
  // - two angry slash eyes (\  /) with white fill pupils
  // - jagged menacing grin

  const eyeOx = r * 0.28;  // horizontal offset of eye centers
  const eyeOy = r * 0.15;  // vertical offset of eye centers (above midline)
  const eyeR = r * 0.18;   // eye white radius
  const pupilR = r * 0.09; // pupil radius

  // Angry brow lines (angled inward toward nose)
  const browLen = r * 0.28;
  const browY = -eyeOy - eyeR - r * 0.04;

  // Jagged mouth (grin with teeth)
  const mouthY = r * 0.22;
  const mouthW = r * 0.6;
  const toothH = r * 0.14;
  const jagged = [
    -mouthW, mouthY,
    -mouthW * 0.55, mouthY,
    -mouthW * 0.55, mouthY + toothH,
    -mouthW * 0.2, mouthY,
    mouthW * 0.2, mouthY,
    mouthW * 0.55, mouthY + toothH,
    mouthW * 0.55, mouthY,
    mouthW, mouthY,
  ];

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
        {/* Head */}
        <Circle radius={r} fill={obj.color} stroke="#ffffff" strokeWidth={2} />

        {/* Left angry brow */}
        <Line points={[-eyeOx - browLen * 0.5, browY - r * 0.06, -eyeOx + browLen * 0.5, browY + r * 0.06]}
          stroke="white" strokeWidth={sw * 1.5} lineCap="round" />
        {/* Right angry brow */}
        <Line points={[eyeOx - browLen * 0.5, browY + r * 0.06, eyeOx + browLen * 0.5, browY - r * 0.06]}
          stroke="white" strokeWidth={sw * 1.5} lineCap="round" />

        {/* Left eye white */}
        <Circle x={-eyeOx} y={-eyeOy} radius={eyeR} fill="white" />
        {/* Left pupil */}
        <Circle x={-eyeOx + r * 0.04} y={-eyeOy + r * 0.04} radius={pupilR} fill="#111" />

        {/* Right eye white */}
        <Circle x={eyeOx} y={-eyeOy} radius={eyeR} fill="white" />
        {/* Right pupil */}
        <Circle x={eyeOx - r * 0.04} y={-eyeOy + r * 0.04} radius={pupilR} fill="#111" />

        {/* Jagged grin */}
        <Line points={jagged} stroke="white" strokeWidth={sw} lineCap="round" lineJoin="round" />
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
