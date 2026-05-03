import { UI_EDITOR_ASSET_REGISTRY } from '@/lib/ui-editor/assetRegistry';
import { UI_EDITOR_DEVICE_PRESETS } from '@/lib/ui-editor/devicePresets';
import type { UiComposerLayoutDocument, UiComposerLayoutNode, UiEditorCreatedNode } from '@/lib/ui-editor/types';

function screenKeyFromRoute(routeKey: string) {
  const cleaned = routeKey.replace(/^\//, '').replace(/[()]/g, '').replace(/\//g, '-');
  return cleaned || 'root';
}

function nodeToLayoutNode(node: UiEditorCreatedNode): UiComposerLayoutNode {
  return {
    id: node.nodeId,
    kind: node.kind,
    x: node.frame.x,
    y: node.frame.y,
    width: node.frame.width,
    height: node.frame.height,
    zIndex: node.zIndex ?? 0,
    anchor: node.anchor ?? 'top-left',
    locked: node.locked || undefined,
    assetKey: node.kind === 'image' ? node.imageAssetKey : undefined,
    resizeMode: node.kind === 'image' ? (node.resizeMode ?? 'contain') : undefined,
    text: node.kind === 'text' ? (node.text ?? '') : undefined,
    fontSize: node.kind === 'text' ? (node.fontSize ?? 20) : undefined,
    textColor: node.kind === 'text' ? (node.textColor ?? '#243158') : undefined,
    backgroundColor: node.kind === 'view' ? node.backgroundColor : undefined,
  };
}

export function buildUiComposerLayout({
  routeKey,
  devicePresetKey,
  nodes,
}: {
  routeKey: string;
  devicePresetKey: string;
  nodes: UiEditorCreatedNode[];
}): UiComposerLayoutDocument {
  const preset = UI_EDITOR_DEVICE_PRESETS.find((item) => item.key === devicePresetKey) ?? UI_EDITOR_DEVICE_PRESETS[0];
  return {
    schemaVersion: 1,
    screenKey: screenKeyFromRoute(routeKey),
    baseDevice: preset.key,
    canvasWidth: preset.logicalWidth,
    canvasHeight: preset.logicalHeight,
    nodes: nodes
      .slice()
      .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0))
      .map(nodeToLayoutNode),
  };
}

export function validateUiComposerLayout(layout: UiComposerLayoutDocument): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  if (layout.schemaVersion !== 1) errors.push('schemaVersion must be 1.');
  if (!layout.screenKey) errors.push('screenKey is required.');
  if (!layout.baseDevice) errors.push('baseDevice is required.');
  if (layout.canvasWidth <= 0 || layout.canvasHeight <= 0) errors.push('canvas size must be positive.');

  for (const node of layout.nodes) {
    if (ids.has(node.id)) errors.push(`duplicate node id: ${node.id}`);
    ids.add(node.id);
    if (node.width <= 0 || node.height <= 0) errors.push(`${node.id} must have positive width and height.`);
    if (node.kind === 'image') {
      if (!node.assetKey) errors.push(`${node.id} image node requires assetKey.`);
      if (node.assetKey && !UI_EDITOR_ASSET_REGISTRY[node.assetKey]) errors.push(`${node.id} references unknown asset ${node.assetKey}.`);
    }
  }

  return errors;
}
