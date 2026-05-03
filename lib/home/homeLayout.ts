import homeLayoutJson from '@/assets/ui-layouts/home.json';
import type { UiComposerLayoutDocument, UiComposerLayoutNode } from '@/lib/ui-editor/types';

export const HOME_LAYOUT = homeLayoutJson as UiComposerLayoutDocument;

export const HOME_LAYOUT_NODES = Object.fromEntries(
  HOME_LAYOUT.nodes.map((node) => [node.id, node])
) as Record<string, UiComposerLayoutNode>;

export function homeLayoutNode(id: string) {
  const node = HOME_LAYOUT_NODES[id];
  if (!node) {
    throw new Error(`Unknown home layout node: ${id}`);
  }
  return node;
}

export function relativeToHomeNode(id: string, originId: string) {
  const node = homeLayoutNode(id);
  const origin = homeLayoutNode(originId);
  return {
    x: node.x - origin.x,
    y: node.y - origin.y,
    width: node.width,
    height: node.height,
  };
}
