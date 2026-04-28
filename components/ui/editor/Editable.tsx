import { usePathname } from 'expo-router';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { UI_EDITOR_BUNDLED_ASSETS } from '@/lib/ui-editor/bundledAssets';
import { useUiEditorStore } from '@/lib/ui-editor/store';
import type { UiEditorNodeKind, UiEditorOverride } from '@/lib/ui-editor/types';

type EditableTextProps = {
  editorKey: string;
  style?: StyleProp<TextStyle>;
  children: string;
  numberOfLines?: number;
};

type EditableViewProps = {
  editorKey: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

type EditableImageProps = {
  editorKey: string;
  style?: StyleProp<ViewStyle>;
  source: ImageSourcePropType;
  defaultAssetKey?: string;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
};

function useNodeId(editorKey: string): { nodeId: string; routeKey: string } {
  const pathname = usePathname();
  const routeKey = pathname || '/';
  return {
    nodeId: `${routeKey}::${editorKey}`,
    routeKey,
  };
}

function useRegisterNode(args: {
  editorKey: string;
  kind: UiEditorNodeKind;
  defaultText?: string;
  defaultImageAssetKey?: string;
}) {
  const { nodeId, routeKey } = useNodeId(args.editorKey);
  const registerNode = useUiEditorStore((s) => s.registerNode);
  const unregisterNode = useUiEditorStore((s) => s.unregisterNode);
  const setNodeFrame = useUiEditorStore((s) => s.setNodeFrame);
  const targetRef = useRef<View | null>(null);

  useEffect(() => {
    registerNode({
      nodeId,
      routeKey,
      localKey: args.editorKey,
      kind: args.kind,
      defaultText: args.defaultText,
      defaultImageAssetKey: args.defaultImageAssetKey,
    });
    return () => unregisterNode(nodeId);
  }, [args.defaultImageAssetKey, args.defaultText, args.editorKey, args.kind, nodeId, registerNode, routeKey, unregisterNode]);

  const reportFrame = () => {
    const target = targetRef.current;
    if (!target) return;
    target.measureInWindow((x, y, width, height) => {
      setNodeFrame(nodeId, { x, y, width, height });
    });
  };

  return {
    nodeId,
    routeKey,
    targetRef,
    reportFrame,
  };
}

function getSharedStyle(override: UiEditorOverride): ViewStyle {
  return {
    ...(override.width ? { width: override.width } : null),
    ...(override.height ? { height: override.height } : null),
    ...(override.x || override.y || override.scale
      ? {
          transform: [
            { translateX: override.x ?? 0 },
            { translateY: override.y ?? 0 },
            { scale: override.scale ?? 1 },
          ],
        }
      : null),
  };
}

function SelectionMask({ nodeId }: { nodeId: string }) {
  const enabled = useUiEditorStore((s) => s.enabled);
  const selectedNodeId = useUiEditorStore((s) => s.selectedNodeId);
  const setSelectedNodeId = useUiEditorStore((s) => s.setSelectedNodeId);
  if (!enabled) return null;
  return (
    <Pressable
      style={[styles.mask, selectedNodeId === nodeId ? styles.maskSelected : null]}
      onPress={() => setSelectedNodeId(nodeId)}
    />
  );
}

function EditableViewDev({ editorKey, style, children }: EditableViewProps) {
  const { nodeId, targetRef, reportFrame } = useRegisterNode({ editorKey, kind: 'view' });
  const override = useUiEditorStore((s) => s.overrides[nodeId]);
  if (override?.deleted) return null;
  return (
    <View ref={targetRef} collapsable={false} onLayout={reportFrame} style={[style, getSharedStyle(override ?? {})]}>
      {children}
      <SelectionMask nodeId={nodeId} />
    </View>
  );
}

export function EditableView(props: EditableViewProps) {
  if (!__DEV__) {
    return <View style={props.style}>{props.children}</View>;
  }
  return <EditableViewDev {...props} />;
}

function EditableTextDev({ editorKey, style, children, numberOfLines }: EditableTextProps) {
  const { nodeId, targetRef, reportFrame } = useRegisterNode({ editorKey, kind: 'text', defaultText: children });
  const override = useUiEditorStore((s) => s.overrides[nodeId]);
  const textStyle = useMemo(
    () => ({
      ...(override?.fontSize ? { fontSize: override.fontSize } : null),
      ...(override?.textColor ? { color: override.textColor } : null),
      ...(override?.fontFamily ? { fontFamily: override.fontFamily } : null),
    }),
    [override?.fontFamily, override?.fontSize, override?.textColor]
  );
  if (override?.deleted) return null;
  const textValue = override?.text ?? children;

  return (
    <View ref={targetRef} collapsable={false} onLayout={reportFrame} style={getSharedStyle(override ?? {})}>
      <Text numberOfLines={numberOfLines} style={[style, textStyle]}>
        {textValue}
      </Text>
      <SelectionMask nodeId={nodeId} />
    </View>
  );
}

export function EditableText(props: EditableTextProps) {
  if (!__DEV__) {
    return (
      <Text numberOfLines={props.numberOfLines} style={props.style}>
        {props.children}
      </Text>
    );
  }
  return <EditableTextDev {...props} />;
}

function EditableImageDev({ editorKey, style, source, defaultAssetKey, resizeMode = 'contain' }: EditableImageProps) {
  const { nodeId, targetRef, reportFrame } = useRegisterNode({
    editorKey,
    kind: 'image',
    defaultImageAssetKey: defaultAssetKey,
  });
  const override = useUiEditorStore((s) => s.overrides[nodeId]);
  if (override?.deleted) return null;
  const imageSource = override?.imageUri
    ? { uri: override.imageUri }
    : override?.imageAssetKey
      ? UI_EDITOR_BUNDLED_ASSETS[override.imageAssetKey] ?? source
      : source;

  return (
    <View ref={targetRef} collapsable={false} onLayout={reportFrame} style={[style, getSharedStyle(override ?? {})]}>
      <Image source={imageSource} style={styles.full} resizeMode={resizeMode} />
      <SelectionMask nodeId={nodeId} />
    </View>
  );
}

export function EditableImage(props: EditableImageProps) {
  if (!__DEV__) {
    return (
      <View style={props.style}>
        <Image source={props.source} style={styles.full} resizeMode={props.resizeMode ?? 'contain'} />
      </View>
    );
  }
  return <EditableImageDev {...props} />;
}


const styles = StyleSheet.create({
  full: {
    width: '100%',
    height: '100%',
  },
  mask: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 0,
    borderColor: '#5B83FF',
  },
  maskSelected: {
    borderWidth: 2,
    borderStyle: 'dashed',
  },
});
