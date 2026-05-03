import { useMemo, useRef } from 'react';
import { Image, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import { getUiEditorAsset } from '@/lib/ui-editor/assetRegistry';
import { useCurrentRouteNodes, useUiEditorStore } from '@/lib/ui-editor/store';
import type { UiEditorCreatedNode, UiEditorFrame } from '@/lib/ui-editor/types';

function ComposerNode({ node, gestureScale }: { node: UiEditorCreatedNode; gestureScale: number }) {
  const selectedNodeId = useUiEditorStore((s) => s.selectedNodeId);
  const setSelectedNodeId = useUiEditorStore((s) => s.setSelectedNodeId);
  const updateCreatedNodeFrame = useUiEditorStore((s) => s.updateCreatedNodeFrame);
  const selected = selectedNodeId === node.nodeId;
  const startFrame = useRef<UiEditorFrame>(node.frame);

  const moveResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => !node.locked,
        onPanResponderGrant: () => {
          startFrame.current = node.frame;
          setSelectedNodeId(node.nodeId);
        },
        onPanResponderMove: (_, gesture) => {
          if (node.locked) return;
          const logicalDx = gesture.dx / gestureScale;
          const logicalDy = gesture.dy / gestureScale;
          updateCreatedNodeFrame(node.nodeId, {
            ...startFrame.current,
            x: startFrame.current.x + logicalDx,
            y: startFrame.current.y + logicalDy,
          });
        },
      }),
    [gestureScale, node.frame, node.locked, node.nodeId, setSelectedNodeId, updateCreatedNodeFrame]
  );

  const resizeResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => !node.locked,
        onPanResponderGrant: () => {
          startFrame.current = node.frame;
          setSelectedNodeId(node.nodeId);
        },
        onPanResponderMove: (_, gesture) => {
          if (node.locked) return;
          const logicalDx = gesture.dx / gestureScale;
          const logicalDy = gesture.dy / gestureScale;
          updateCreatedNodeFrame(node.nodeId, {
            ...startFrame.current,
            width: startFrame.current.width + logicalDx,
            height: startFrame.current.height + logicalDy,
          });
        },
      }),
    [gestureScale, node.frame, node.locked, node.nodeId, setSelectedNodeId, updateCreatedNodeFrame]
  );

  const asset = getUiEditorAsset(node.imageAssetKey);
  const nodeStyle = {
    left: node.frame.x,
    top: node.frame.y,
    width: node.frame.width,
    height: node.frame.height,
    zIndex: node.zIndex ?? 0,
  };

  return (
    <Pressable
      {...moveResponder.panHandlers}
      onPress={() => setSelectedNodeId(node.nodeId)}
      style={[styles.node, nodeStyle, selected ? styles.nodeSelected : styles.nodeIdle, node.locked ? styles.locked : null]}>
      {node.kind === 'image' && asset ? (
        <Image source={asset.source} resizeMode={node.resizeMode ?? 'contain'} style={styles.fill} />
      ) : null}
      {node.kind === 'text' ? (
        <Text
          numberOfLines={3}
          style={[
            styles.textNode,
            {
              color: node.textColor ?? '#243158',
              fontSize: node.fontSize ?? 20,
            },
          ]}>
          {node.text ?? 'New text'}
        </Text>
      ) : null}
      {node.kind === 'view' ? <View style={[styles.fill, { backgroundColor: node.backgroundColor ?? 'rgba(255,255,255,0.7)' }]} /> : null}
      {selected ? (
        <>
          <View pointerEvents="none" style={styles.nodeLabel}>
            <Text style={styles.nodeLabelText}>{node.kind === 'image' ? node.imageAssetKey : node.kind}</Text>
          </View>
          <View {...resizeResponder.panHandlers} style={styles.resizeHandle} />
        </>
      ) : null}
    </Pressable>
  );
}

export function UiComposerLayer({ gestureScale }: { gestureScale: number }) {
  const routeKey = useUiEditorStore((s) => s.routeKey);
  const composerMode = useUiEditorStore((s) => s.composerMode);
  const nodes = useCurrentRouteNodes(routeKey);

  if (!composerMode) return null;

  return (
    <View pointerEvents="box-none" style={styles.layer}>
      {nodes
        .slice()
        .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0))
        .map((node) => (
          <ComposerNode key={node.nodeId} node={node} gestureScale={gestureScale} />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  node: {
    position: 'absolute',
    borderWidth: 1,
    overflow: 'visible',
  },
  nodeIdle: {
    borderColor: 'rgba(88, 116, 255, 0.28)',
  },
  nodeSelected: {
    borderColor: '#315CFF',
    borderWidth: 2,
  },
  locked: {
    borderStyle: 'dashed',
    opacity: 0.72,
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  textNode: {
    width: '100%',
    height: '100%',
    fontWeight: '900',
    textAlignVertical: 'center',
  },
  nodeLabel: {
    position: 'absolute',
    left: 0,
    top: -20,
    maxWidth: 180,
    minHeight: 18,
    borderRadius: 4,
    paddingHorizontal: 5,
    justifyContent: 'center',
    backgroundColor: '#315CFF',
  },
  nodeLabelText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  resizeHandle: {
    position: 'absolute',
    right: -7,
    bottom: -7,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#315CFF',
  },
});
