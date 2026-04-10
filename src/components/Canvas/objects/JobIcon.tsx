import { Image as KonvaImage, Circle, Text, Group, Transformer } from 'react-konva';
import { useEffect, useRef, useState } from 'react';
import Konva from 'konva';
import type { JobObject } from '../../../types';

interface Props {
  obj: JobObject;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<JobObject>) => void;
}

export function JobIconShape({ obj, isSelected, onSelect, onChange }: Props) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    const img = new window.Image();
    img.src = `/icons/jobs/${obj.job}.png`;
    img.onload = () => setImage(img);
  }, [obj.job]);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const half = obj.size / 2;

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
        {obj.showBg && (
          <Circle radius={half} fill={obj.bgColor} />
        )}
        {image && (
          <KonvaImage
            image={image}
            width={obj.size}
            height={obj.size}
            offsetX={half}
            offsetY={half}
          />
        )}
        {obj.label && (
          <Text
            text={obj.label}
            fontSize={12}
            fill={obj.labelColor || '#ffffff'}
            y={half + 2}
            align="center"
            width={obj.size}
            offsetX={obj.size / 2}
          />
        )}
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
