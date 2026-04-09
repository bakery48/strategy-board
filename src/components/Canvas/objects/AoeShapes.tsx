import { Circle, Arc, Rect, Ring, Group, Transformer } from 'react-konva';
import { useEffect, useRef } from 'react';
import Konva from 'konva';
import type { AoeCircleObject, AoeConeObject, AoeRectObject, AoeDonutObject } from '../../../types';

type AoeObject = AoeCircleObject | AoeConeObject | AoeRectObject | AoeDonutObject;

interface Props<T extends AoeObject> {
  obj: T;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<T>) => void;
}

function useTransformer(isSelected: boolean, groupRef: React.RefObject<Konva.Group | null>, trRef: React.RefObject<Konva.Transformer | null>) {
  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);
}

export function AoeCircleShape({ obj, isSelected, onSelect, onChange }: Props<AoeCircleObject>) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);
  useTransformer(isSelected, groupRef, trRef);

  return (
    <>
      <Group
        ref={groupRef}
        x={obj.x} y={obj.y} rotation={obj.rotation} opacity={obj.opacity}
        draggable={!obj.locked}
        onClick={onSelect} onTap={onSelect}
        onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() } as Partial<AoeCircleObject>)}
        onTransformEnd={() => {
          const n = groupRef.current!;
          onChange({ x: n.x(), y: n.y(), rotation: n.rotation(), radius: obj.radius * n.scaleX() } as Partial<AoeCircleObject>);
          n.scaleX(1); n.scaleY(1);
        }}
      >
        <Circle radius={obj.radius} fill={obj.color} stroke={obj.strokeColor} strokeWidth={2} />
      </Group>
      {isSelected && <Transformer ref={trRef} rotateEnabled keepRatio enabledAnchors={['top-left','top-right','bottom-left','bottom-right']} />}
    </>
  );
}

export function AoeConeShape({ obj, isSelected, onSelect, onChange }: Props<AoeConeObject>) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);
  useTransformer(isSelected, groupRef, trRef);

  return (
    <>
      <Group
        ref={groupRef}
        x={obj.x} y={obj.y} rotation={obj.rotation} opacity={obj.opacity}
        draggable={!obj.locked}
        onClick={onSelect} onTap={onSelect}
        onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() } as Partial<AoeConeObject>)}
        onTransformEnd={() => {
          const n = groupRef.current!;
          onChange({ x: n.x(), y: n.y(), rotation: n.rotation(), radius: obj.radius * n.scaleX() } as Partial<AoeConeObject>);
          n.scaleX(1); n.scaleY(1);
        }}
      >
        <Arc
          innerRadius={0}
          outerRadius={obj.radius}
          angle={obj.angle}
          rotation={-obj.angle / 2}
          fill={obj.color}
          stroke={obj.strokeColor}
          strokeWidth={2}
        />
      </Group>
      {isSelected && <Transformer ref={trRef} rotateEnabled enabledAnchors={['top-left','top-right','bottom-left','bottom-right']} />}
    </>
  );
}

export function AoeRectShape({ obj, isSelected, onSelect, onChange }: Props<AoeRectObject>) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);
  useTransformer(isSelected, groupRef, trRef);

  return (
    <>
      <Group
        ref={groupRef}
        x={obj.x} y={obj.y} rotation={obj.rotation} opacity={obj.opacity}
        draggable={!obj.locked}
        onClick={onSelect} onTap={onSelect}
        onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() } as Partial<AoeRectObject>)}
        onTransformEnd={() => {
          const n = groupRef.current!;
          onChange({
            x: n.x(), y: n.y(), rotation: n.rotation(),
            width: obj.width * n.scaleX(), height: obj.height * n.scaleY()
          } as Partial<AoeRectObject>);
          n.scaleX(1); n.scaleY(1);
        }}
      >
        <Rect
          width={obj.width}
          height={obj.height}
          offsetX={obj.width / 2}
          offsetY={obj.height / 2}
          fill={obj.color}
          stroke={obj.strokeColor}
          strokeWidth={2}
        />
      </Group>
      {isSelected && <Transformer ref={trRef} rotateEnabled enabledAnchors={['top-left','top-right','bottom-left','bottom-right','middle-left','middle-right','top-center','bottom-center']} />}
    </>
  );
}

export function AoeDonutShape({ obj, isSelected, onSelect, onChange }: Props<AoeDonutObject>) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);
  useTransformer(isSelected, groupRef, trRef);

  return (
    <>
      <Group
        ref={groupRef}
        x={obj.x} y={obj.y} rotation={obj.rotation} opacity={obj.opacity}
        draggable={!obj.locked}
        onClick={onSelect} onTap={onSelect}
        onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() } as Partial<AoeDonutObject>)}
        onTransformEnd={() => {
          const n = groupRef.current!;
          const s = n.scaleX();
          onChange({ x: n.x(), y: n.y(), rotation: n.rotation(), innerRadius: obj.innerRadius * s, outerRadius: obj.outerRadius * s } as Partial<AoeDonutObject>);
          n.scaleX(1); n.scaleY(1);
        }}
      >
        <Ring innerRadius={obj.innerRadius} outerRadius={obj.outerRadius} fill={obj.color} stroke={obj.strokeColor} strokeWidth={2} />
      </Group>
      {isSelected && <Transformer ref={trRef} rotateEnabled keepRatio enabledAnchors={['top-left','top-right','bottom-left','bottom-right']} />}
    </>
  );
}
