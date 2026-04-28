import { usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { EditableImage, EditableText } from '@/components/ui/editor/Editable';
import { UI_EDITOR_BUNDLED_ASSETS } from '@/lib/ui-editor/bundledAssets';
import { useCurrentRouteNodes } from '@/lib/ui-editor/store';

export function UiEditorCreatedLayer() {
  const pathname = usePathname();
  const routeKey = pathname || '/';
  const nodes = useCurrentRouteNodes(routeKey);
  if (!__DEV__) return null;

  return (
    <View pointerEvents="box-none" style={styles.layer}>
      {nodes.map((node) => {
        const frameStyle = {
          position: 'absolute' as const,
          left: node.frame.x,
          top: node.frame.y,
          width: node.frame.width,
          height: node.frame.height,
        };
        if (node.kind === 'text') {
          return (
            <EditableText key={node.nodeId} editorKey={node.nodeId.split('::')[1]} style={[styles.textNode, frameStyle]}>
              {node.text ?? '新文本'}
            </EditableText>
          );
        }
        return (
          <EditableImage
            key={node.nodeId}
            editorKey={node.nodeId.split('::')[1]}
            style={frameStyle}
            source={UI_EDITOR_BUNDLED_ASSETS[node.imageAssetKey ?? 'ocki-small']}
            defaultAssetKey={node.imageAssetKey ?? 'ocki-small'}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 80,
  },
  textNode: {
    fontSize: 18,
    color: '#212446',
    fontWeight: '700',
  },
});
