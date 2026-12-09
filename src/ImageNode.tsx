import { ColorMatrix, Group, Image, useImage } from '@shopify/react-native-skia';
import { memo } from 'react';
import type { BoardImage } from './types';

// Luminancia (Rec. 709) en los tres canales; la transparencia no cambia.
const GRAY = [
  0.2126, 0.7152, 0.0722, 0, 0,
  0.2126, 0.7152, 0.0722, 0, 0,
  0.2126, 0.7152, 0.0722, 0, 0,
  0, 0, 0, 1, 0,
];

function ImageNode({ item, forceGray }: { item: BoardImage; forceGray: boolean }) {
  const image = useImage(item.uri);
  if (!image) return null;
  const { x, y, width, height, flipX, flipY } = item;
  return (
    <Group
      transform={[
        { translateX: x },
        { translateY: y },
        { scaleX: flipX ? -1 : 1 },
        { scaleY: flipY ? -1 : 1 },
      ]}
    >
      <Image image={image} x={-width / 2} y={-height / 2} width={width} height={height} fit="fill">
        {(item.gray || forceGray) && <ColorMatrix matrix={GRAY} />}
      </Image>
    </Group>
  );
}

// memo: al mover una imagen no se vuelven a calcular las demás.
export default memo(ImageNode);
