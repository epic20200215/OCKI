import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_UI_EDITOR_DEVICE_PRESET_KEY } from '@/lib/ui-editor/devicePresets';
import type { UiEditorCreatedNode, UiEditorFrame, UiEditorOverride, UiEditorRegisteredNode } from '@/lib/ui-editor/types';

type UiEditorStoreState = {
  enabled: boolean;
  panelOpen: boolean;
  selectedNodeId: string | null;
  devicePresetKey: string;
  routeKey: string;
  runtimeNodes: Record<string, UiEditorRegisteredNode>;
  overrides: Record<string, UiEditorOverride>;
  createdNodesByRoute: Record<string, UiEditorCreatedNode[]>;
  setRouteKey: (routeKey: string) => void;
  toggleEnabled: () => void;
  setPanelOpen: (open: boolean) => void;
  setSelectedNodeId: (nodeId: string | null) => void;
  setDevicePresetKey: (presetKey: string) => void;
  registerNode: (node: UiEditorRegisteredNode) => void;
  unregisterNode: (nodeId: string) => void;
  setNodeFrame: (nodeId: string, frame: UiEditorFrame) => void;
  patchOverride: (nodeId: string, patch: Partial<UiEditorOverride>) => void;
  addTextNodeForRoute: (routeKey: string) => void;
  addImageNodeForRoute: (routeKey: string) => void;
  resetCurrentRoute: () => void;
  clearSelection: () => void;
};

function getCreatedNode(routeKey: string, kind: 'text' | 'image', index: number): UiEditorCreatedNode {
  return {
    nodeId: `${routeKey}::created-${kind}-${Date.now()}-${index}`,
    routeKey,
    kind,
    text: kind === 'text' ? '新文本' : undefined,
    imageAssetKey: kind === 'image' ? 'ocki-small' : undefined,
    frame: {
      x: 40,
      y: 180 + index * 24,
      width: kind === 'text' ? 220 : 120,
      height: kind === 'text' ? 42 : 120,
    },
  };
}

export const useUiEditorStore = create<UiEditorStoreState>()(
  persist(
    (set, get) => ({
      enabled: false,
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
            panelOpen: true,
            selectedNodeId: nextEnabled ? state.selectedNodeId : null,
          };
        }),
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
                frame,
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
      addTextNodeForRoute: (routeKey) =>
        set((state) => {
          const current = state.createdNodesByRoute[routeKey] ?? [];
          const created = getCreatedNode(routeKey, 'text', current.length + 1);
          return {
            createdNodesByRoute: {
              ...state.createdNodesByRoute,
              [routeKey]: [...current, created],
            },
            selectedNodeId: created.nodeId,
          };
        }),
      addImageNodeForRoute: (routeKey) =>
        set((state) => {
          const current = state.createdNodesByRoute[routeKey] ?? [];
          const created = getCreatedNode(routeKey, 'image', current.length + 1);
          return {
            createdNodesByRoute: {
              ...state.createdNodesByRoute,
              [routeKey]: [...current, created],
            },
            selectedNodeId: created.nodeId,
          };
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
        overrides: state.overrides,
        createdNodesByRoute: state.createdNodesByRoute,
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<UiEditorStoreState> | undefined;
        return {
          ...current,
          devicePresetKey: p?.devicePresetKey ?? current.devicePresetKey,
          overrides: p?.overrides ?? current.overrides,
          createdNodesByRoute: p?.createdNodesByRoute ?? current.createdNodesByRoute,
        };
      },
    }
  )
);

export function useCurrentRouteNodes(routeKey: string): UiEditorCreatedNode[] {
  return useUiEditorStore((s) => s.createdNodesByRoute[routeKey] ?? []);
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
