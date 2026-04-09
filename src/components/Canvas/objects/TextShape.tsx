import { Text, Transformer } from 'react-konva';
import { useEffect, useRef } from 'react';
import Konva from 'konva';
import type { TextObject } from '../../../types';

interface Props {
  obj: TextObject;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<TextObject>) => void;
}

export function TextShape({ obj, isSelected, onSelect, onChange }: Props) {
  const textRef = useRef<Konva.Text>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && textRef.current) {
      trRef.current.nodes([textRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      <Text
        ref={textRef}
        x={obj.x}
        y={obj.y}
        text={obj.text}
        fontSize={obj.fontSize}
        fill={obj.color}
        fontStyle={obj.bold ? 'bold' : 'normal'}
        rotation={obj.rotation}
        opacity={obj.opacity}
        draggable={!obj.locked}
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
        onTransformEnd={() => {
          const n = textRef.current!;
          onChange({
            x: n.x(),
            y: n.y(),
            rotation: n.rotation(),
            fontSize: Math.max(8, obj.fontSize * n.scaleX()),
          });
          n.scaleX(1);
          n.scaleY(1);
        }}
      />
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
