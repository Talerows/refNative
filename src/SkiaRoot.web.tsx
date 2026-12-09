// Web: primero hay que descargar CanvasKit y solo después importar el lienzo.
import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { Text } from 'react-native';

export default function SkiaRoot() {
  return (
    <WithSkiaWeb
      getComponent={() => import('./Board')}
      fallback={<Text style={{ color: '#ccc', padding: 20 }}>Cargando lienzo…</Text>}
    />
  );
}
