import { Image as KonvaImage, Group, Transformer } from 'react-konva';
import { useEffect, useRef, useState } from 'react';
import Konva from 'konva';
import type { ImageObject } from '../../../types';

interface Props {
  obj: ImageObject;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<ImageObject>) => void;
}

export function ImageShape({ obj, isSelected, onSelect, onChange }: Props) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => setImage(img);
    img.src = obj.dataUrl;
  }, [obj.dataUrl]);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const hw = obj.width / 2;
  const hh = obj.height / 2;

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
            width: obj.width * node.scaleX(),
            height: obj.height * node.scaleY(),
          });
          node.scaleX(1);
          node.scaleY(1);
        }}
      >
        {image && (
          <KonvaImage
            image={image}
            width={obj.width}
            height={obj.height}
            offsetX={hw}
            offsetY={hh}
          />
        )}
      </Group>
      {isSelected && (
        <Transformer ref={trRef} rotateEnabled keepRatio={false} />
      )}
    </>
  );
}
