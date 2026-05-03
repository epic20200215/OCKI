import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { UI_EDITOR_ASSETS } from '@/lib/ui-editor/assetRegistry';
import { DEFAULT_UI_EDITOR_DEVICE_PRESET_KEY } from '@/lib/ui-editor/devicePresets';
import type { UiEditorCreatedNode, UiEditorFrame, UiEditorOverride, UiEditorRegisteredNode } from '@/lib/ui-editor/types';

type UiEditorStoreState = {
  enabled: boolean;
  composerMode: boolean;
  panelOpen: boolean;
  selectedNodeId: string | null;
  devicePresetKey: string;
  routeKey: string;
  runtimeNodes: Record<string, UiEditorRegisteredNode>;
  overrides: Record<string, UiEditorOverride>;
  createdNodesByRoute: Record<string, UiEditorCreatedNode[]>;
  setRouteKey: (routeKey: string) => void;
  toggleEnabled: () => void;
  setComposerMode: (enabled: boolean) => void;
  setPanelOpen: (open: boolean) => void;
  setSelectedNodeId: (nodeId: string | null) => void;
  setDevicePresetKey: (presetKey: string) => void;
  registerNode: (node: UiEditorRegisteredNode) => void;
  unregisterNode: (nodeId: string) => void;
  setNodeFrame: (nodeId: string, frame: UiEditorFrame) => void;
  patchOverride: (nodeId: string, patch: Partial<UiEditorOverride>) => void;
  addTextNodeForRoute: (routeKey: string) => UiEditorCreatedNode;
  addImageNodeForRoute: (routeKey: string, assetKey?: string) => UiEditorCreatedNode;
  updateCreatedNodeFrame: (nodeId: string, frame: UiEditorFrame) => void;
  patchCreatedNode: (nodeId: string, patch: Partial<UiEditorCreatedNode>) => void;
  removeCreatedNode: (nodeId: string) => void;
  duplicateCreatedNode: (nodeId: string) => void;
  nudgeSelectedNode: (dx: number, dy: number) => void;
  resizeSelectedNode: (dw: number, dh: number) => void;
  changeSelectedNodeZIndex: (delta: number) => void;
  resetCurrentRoute: () => void;
  clearSelection: () => void;
};

const EMPTY_CREATED_NODES: UiEditorCreatedNode[] = [];

function clampFrame(frame: UiEditorFrame): UiEditorFrame {
  return {
    x: Math.round(frame.x),
    y: Math.round(frame.y),
    width: Math.max(4, Math.round(frame.width)),
    height: Math.max(4, Math.round(frame.height)),
  };
}

function getDefaultImageFrame(assetKey: string | undefined, index: number): UiEditorFrame {
  const asset = UI_EDITOR_ASSETS.find((item) => item.key === assetKey) ?? UI_EDITOR_ASSETS[0];
  const maxWidth = 180;
  const scale = asset ? Math.min(1, maxWidth / asset.width) : 1;
  return {
    x: 36,
    y: 144 + index * 18,
    width: asset ? Math.max(24, Math.round(asset.width * scale)) : 120,
    height: asset ? Math.max(24, Math.round(asset.height * scale)) : 120,
  };
}

function getCreatedNode(routeKey: string, kind: 'text' | 'image', index: number, assetKey?: string): UiEditorCreatedNode {
  const fallbackAssetKey = UI_EDITOR_ASSETS[0]?.key ?? 'home.home-background';
  const imageAssetKey = assetKey ?? fallbackAssetKey;
  return {
    nodeId: `${routeKey}::created-${kind}-${Date.now()}-${index}`,
    routeKey,
    kind,
    text: kind === 'text' ? 'New text' : undefined,
    imageAssetKey: kind === 'image' ? imageAssetKey : undefined,
    textColor: '#243158',
    fontSize: kind === 'text' ? 20 : undefined,
    zIndex: index,
    resizeMode: kind === 'image' ? 'contain' : undefined,
    anchor: 'top-left',
    locked: false,
    frame:
      kind === 'text'
        ? {
            x: 36,
            y: 144 + index * 18,
            width: 220,
            height: 44,
          }
        : getDefaultImageFrame(imageAssetKey, index),
  };
}

function findCreatedNodeById(state: UiEditorStoreState, nodeId: string) {
  for (const routeKey of Object.keys(state.createdNodesByRoute)) {
    const index = state.createdNodesByRoute[routeKey]?.findIndex((node) => node.nodeId === nodeId) ?? -1;
    if (index >= 0) {
      return { routeKey, index, node: state.createdNodesByRoute[routeKey][index] };
    }
  }
  return null;
}

function patchCreatedNodeById(
  state: UiEditorStoreState,
  nodeId: string,
  updater: (node: UiEditorCreatedNode) => UiEditorCreatedNode
) {
  const hit = findCreatedNodeById(state, nodeId);
  if (!hit) return state;
  const current = state.createdNodesByRoute[hit.routeKey] ?? [];
  return {
    ...state,
    createdNodesByRoute: {
      ...state.createdNodesByRoute,
      [hit.routeKey]: current.map((node, index) => (index === hit.index ? updater(node) : node)),
    },
  };
}

export const useUiEditorStore = create<UiEditorStoreState>()(
  persist(
    (set, get) => ({
      enabled: false,
      composerMode: false,
      panelOpen: false,
      selectedNodeId: null,
      devicePresetKey: DEFAULT_UI_EDITOR_DEVICE_PRESET_KEY,
      routeKey: '/',
      runtimeNodes: {},
      overrides: {},
      createdNodesByRoute: {},
      setRouteKey: (routeKey) => set({ routeKey }),
      toggleEnabled: () =>
        set((state) => {
          const nextEnabled = !state.enabled;
          return {
            enabled: nextEnabled,
            composerMode: nextEnabled ? state.composerMode : false,
            panelOpen: true,
            selectedNodeId: nextEnabled ? state.selectedNodeId : null,
          };
        }),
      setComposerMode: (composerMode) =>
        set((state) => ({
          composerMode,
          enabled: composerMode ? true : state.enabled,
          panelOpen: true,
          selectedNodeId: composerMode ? state.selectedNodeId : null,
        })),
      setPanelOpen: (panelOpen) => set({ panelOpen }),
      setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
      setDevicePresetKey: (devicePresetKey) => set({ devicePresetKey }),
      registerNode: (node) =>
        set((state) => ({
          runtimeNodes: {
            ...state.runtimeNodes,
            [node.nodeId]: {
              ...state.runtimeNodes[node.nodeId],
              ...node,
            },
          },
        })),
      unregisterNode: (nodeId) =>
        set((state) => {
          const next = { ...state.runtimeNodes };
          delete next[nodeId];
          return { runtimeNodes: next };
        }),
      setNodeFrame: (nodeId, frame) =>
        set((state) => {
          const current = state.runtimeNodes[nodeId];
          if (!current) return state;
          return {
            runtimeNodes: {
              ...state.runtimeNodes,
              [nodeId]: {
                ...current,
                frame: clampFrame(frame),
              },
            },
          };
        }),
      patchOverride: (nodeId, patch) =>
        set((state) => ({
          overrides: {
            ...state.overrides,
            [nodeId]: {
              ...state.overrides[nodeId],
              ...patch,
            },
          },
        })),
      addTextNodeForRoute: (routeKey) => {
        const current = get().createdNodesByRoute[routeKey] ?? [];
        const created = getCreatedNode(routeKey, 'text', current.length + 1);
        set((state) => ({
          createdNodesByRoute: {
            ...state.createdNodesByRoute,
            [routeKey]: [...(state.createdNodesByRoute[routeKey] ?? []), created],
          },
          selectedNodeId: created.nodeId,
          composerMode: true,
          enabled: true,
        }));
        return created;
      },
      addImageNodeForRoute: (routeKey, assetKey) => {
        const current = get().createdNodesByRoute[routeKey] ?? [];
        const created = getCreatedNode(routeKey, 'image', current.length + 1, assetKey);
        set((state) => ({
          createdNodesByRoute: {
            ...state.createdNodesByRoute,
            [routeKey]: [...(state.createdNodesByRoute[routeKey] ?? []), created],
          },
          selectedNodeId: created.nodeId,
          composerMode: true,
          enabled: true,
        }));
        return created;
      },
      updateCreatedNodeFrame: (nodeId, frame) =>
        set((state) =>
          patchCreatedNodeById(state, nodeId, (node) => ({
            ...node,
            frame: clampFrame(frame),
          }))
        ),
      patchCreatedNode: (nodeId, patch) =>
        set((state) =>
          patchCreatedNodeById(state, nodeId, (node) => ({
            ...node,
            ...patch,
            frame: patch.frame ? clampFrame(patch.frame) : node.frame,
          }))
        ),
      removeCreatedNode: (nodeId) =>
        set((state) => {
          const hit = findCreatedNodeById(state, nodeId);
          if (!hit) return state;
          const current = state.createdNodesByRoute[hit.routeKey] ?? [];
          return {
            createdNodesByRoute: {
              ...state.createdNodesByRoute,
              [hit.routeKey]: current.filter((node) => node.nodeId !== nodeId),
            },
            selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
          };
        }),
      duplicateCreatedNode: (nodeId) =>
        set((state) => {
          const hit = findCreatedNodeById(state, nodeId);
          if (!hit) return state;
          const copy: UiEditorCreatedNode = {
            ...hit.node,
            nodeId: `${hit.node.routeKey}::copy-${Date.now()}`,
            frame: {
              ...hit.node.frame,
              x: hit.node.frame.x + 16,
              y: hit.node.frame.y + 16,
            },
            zIndex: (hit.node.zIndex ?? 0) + 1,
            locked: false,
          };
          const current = state.createdNodesByRoute[hit.routeKey] ?? [];
          return {
            createdNodesByRoute: {
              ...state.createdNodesByRoute,
              [hit.routeKey]: [...current, copy],
            },
            selectedNodeId: copy.nodeId,
          };
        }),
      nudgeSelectedNode: (dx, dy) =>
        set((state) => {
          if (!state.selectedNodeId) return state;
          return patchCreatedNodeById(state, state.selectedNodeId, (node) => ({
            ...node,
            frame: clampFrame({
              ...node.frame,
              x: node.frame.x + dx,
              y: node.frame.y + dy,
            }),
          }));
        }),
      resizeSelectedNode: (dw, dh) =>
        set((state) => {
          if (!state.selectedNodeId) return state;
          return patchCreatedNodeById(state, state.selectedNodeId, (node) => ({
            ...node,
            frame: clampFrame({
              ...node.frame,
              width: node.frame.width + dw,
              height: node.frame.height + dh,
            }),
          }));
        }),
      changeSelectedNodeZIndex: (delta) =>
        set((state) => {
          if (!state.selectedNodeId) return state;
          return patchCreatedNodeById(state, state.selectedNodeId, (node) => ({
            ...node,
            zIndex: (node.zIndex ?? 0) + delta,
          }));
        }),
      resetCurrentRoute: () =>
        set((state) => {
          const routeKey = state.routeKey;
          const activeNodeIds = new Set<string>();
          Object.values(state.runtimeNodes).forEach((node) => {
            if (node.routeKey === routeKey) {
              activeNodeIds.add(node.nodeId);
            }
          });
          (state.createdNodesByRoute[routeKey] ?? []).forEach((node) => activeNodeIds.add(node.nodeId));

          const nextOverrides = { ...state.overrides };
          activeNodeIds.forEach((nodeId) => {
            delete nextOverrides[nodeId];
          });
          const nextCreatedByRoute = { ...state.createdNodesByRoute };
          delete nextCreatedByRoute[routeKey];
          return {
            overrides: nextOverrides,
            createdNodesByRoute: nextCreatedByRoute,
            selectedNodeId: null,
          };
        }),
      clearSelection: () => set({ selectedNodeId: null }),
    }),
    {
      name: 'ocki-ui-editor-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        devicePresetKey: state.devicePresetKey,
        composerMode: state.composerMode,
        overrides: state.overrides,
        createdNodesByRoute: state.createdNodesByRoute,
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<UiEditorStoreState> | undefined;
        return {
          ...current,
          devicePresetKey: p?.devicePresetKey ?? current.devicePresetKey,
          composerMode: p?.composerMode ?? current.composerMode,
          overrides: p?.overrides ?? current.overrides,
          createdNodesByRoute: p?.createdNodesByRoute ?? current.createdNodesByRoute,
        };
      },
    }
  )
);

export function useCurrentRouteNodes(routeKey: string): UiEditorCreatedNode[] {
  return useUiEditorStore((s) => s.createdNodesByRoute[routeKey] ?? EMPTY_CREATED_NODES);
}

export function getSelectedNode() {
  const state = useUiEditorStore.getState();
  if (!state.selectedNodeId) return null;
  const runtimeNode = state.runtimeNodes[state.selectedNodeId];
  if (runtimeNode) {
    return {
      nodeId: runtimeNode.nodeId,
      kind: runtimeNode.kind,
      routeKey: runtimeNode.routeKey,
      defaultText: runtimeNode.defaultText,
      defaultImageAssetKey: runtimeNode.defaultImageAssetKey,
      override: state.overrides[runtimeNode.nodeId] ?? {},
      frame: runtimeNode.frame,
    };
  }
  const createdNode = (state.createdNodesByRoute[state.routeKey] ?? []).find((item) => item.nodeId === state.selectedNodeId);
  if (!createdNode) return null;
  return {
    nodeId: createdNode.nodeId,
    kind: createdNode.kind,
    routeKey: createdNode.routeKey,
    defaultText: createdNode.text,
    defaultImageAssetKey: createdNode.imageAssetKey,
    override: state.overrides[createdNode.nodeId] ?? {},
    frame: createdNode.frame,
  };
}
