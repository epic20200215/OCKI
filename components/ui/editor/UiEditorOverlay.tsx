import { usePathname, useRouter } from 'expo-router';
import { openDatabaseAsync } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { getEconomyConfig } from '@/lib/config/appConfig';
import { getOckiDatabaseName } from '@/lib/db/databaseName';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { useUserStore } from '@/lib/stores/userStore';
import { UI_EDITOR_ASSETS } from '@/lib/ui-editor/assetRegistry';
import { UI_EDITOR_DEVICE_PRESETS } from '@/lib/ui-editor/devicePresets';
import { buildUiComposerLayout, validateUiComposerLayout } from '@/lib/ui-editor/layoutExport';
import { useCurrentRouteNodes, useUiEditorStore } from '@/lib/ui-editor/store';
import { GM_TASK_CATALOG, GM_TASK_ID_SET } from '@/lib/ui-editor/taskCatalog';
import type { UiComposerResizeMode, UiEditorCreatedNode } from '@/lib/ui-editor/types';

const RESIZE_MODES: UiComposerResizeMode[] = ['contain', 'cover', 'stretch', 'center'];
const HOME_FALLBACK_TASK_IDS = [
  'task_main_lost_pet_basic',
  'task_daily_farm_leaf_signal_sort',
  'task_daily_forest_water_source_check',
] as const;

function parseNumberInput(value: string, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function routeScreenFileName(screenKey: string) {
  return `${screenKey || 'screen'}.json`;
}

function downloadJson(fileName: string, content: string) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return false;
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return true;
}

function NodeInspector({ node }: { node: UiEditorCreatedNode }) {
  const patchCreatedNode = useUiEditorStore((s) => s.patchCreatedNode);
  const removeCreatedNode = useUiEditorStore((s) => s.removeCreatedNode);
  const duplicateCreatedNode = useUiEditorStore((s) => s.duplicateCreatedNode);
  const nudgeSelectedNode = useUiEditorStore((s) => s.nudgeSelectedNode);
  const resizeSelectedNode = useUiEditorStore((s) => s.resizeSelectedNode);
  const changeSelectedNodeZIndex = useUiEditorStore((s) => s.changeSelectedNodeZIndex);

  const patchFrame = (patch: Partial<UiEditorCreatedNode['frame']>) => {
    patchCreatedNode(node.nodeId, {
      frame: {
        ...node.frame,
        ...patch,
      },
    });
  };

  return (
    <View style={styles.inspector}>
      <View style={styles.rowBetween}>
        <View style={styles.flex}>
          <Text style={styles.label}>Selected node</Text>
          <Text style={styles.nodeId} numberOfLines={1}>
            {node.nodeId}
          </Text>
        </View>
        <Pressable style={[styles.smallButton, node.locked ? styles.smallButtonActive : null]} onPress={() => patchCreatedNode(node.nodeId, { locked: !node.locked })}>
          <Text style={styles.smallButtonText}>{node.locked ? 'Locked' : 'Lock'}</Text>
        </Pressable>
      </View>

      <View style={styles.metricGrid}>
        {([
          ['x', node.frame.x],
          ['y', node.frame.y],
          ['w', node.frame.width],
          ['h', node.frame.height],
        ] as const).map(([key, value]) => (
          <View key={key} style={styles.metricCell}>
            <Text style={styles.metricLabel}>{key}</Text>
            <TextInput
              value={String(value)}
              keyboardType="numeric"
              onChangeText={(text) => {
                const next = parseNumberInput(text, value);
                if (key === 'x') patchFrame({ x: next });
                if (key === 'y') patchFrame({ y: next });
                if (key === 'w') patchFrame({ width: next });
                if (key === 'h') patchFrame({ height: next });
              }}
              style={styles.metricInput}
            />
          </View>
        ))}
      </View>

      <View style={styles.rowWrap}>
        <Pressable style={styles.smallButton} onPress={() => nudgeSelectedNode(0, -1)}>
          <Text style={styles.smallButtonText}>Up 1</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={() => nudgeSelectedNode(0, 1)}>
          <Text style={styles.smallButtonText}>Down 1</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={() => nudgeSelectedNode(-1, 0)}>
          <Text style={styles.smallButtonText}>Left 1</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={() => nudgeSelectedNode(1, 0)}>
          <Text style={styles.smallButtonText}>Right 1</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={() => resizeSelectedNode(4, 4)}>
          <Text style={styles.smallButtonText}>Size +</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={() => resizeSelectedNode(-4, -4)}>
          <Text style={styles.smallButtonText}>Size -</Text>
        </Pressable>
      </View>

      <View style={styles.rowWrap}>
        <Pressable style={styles.smallButton} onPress={() => changeSelectedNodeZIndex(1)}>
          <Text style={styles.smallButtonText}>Layer +</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={() => changeSelectedNodeZIndex(-1)}>
          <Text style={styles.smallButtonText}>Layer -</Text>
        </Pressable>
        <Pressable style={styles.smallButton} onPress={() => duplicateCreatedNode(node.nodeId)}>
          <Text style={styles.smallButtonText}>Duplicate</Text>
        </Pressable>
        <Pressable style={styles.dangerButton} onPress={() => removeCreatedNode(node.nodeId)}>
          <Text style={styles.dangerButtonText}>Delete</Text>
        </Pressable>
      </View>

      {node.kind === 'image' ? (
        <>
          <Text style={styles.label}>Image asset</Text>
          <View style={styles.assetSelectList}>
            {UI_EDITOR_ASSETS.map((asset) => (
              <Pressable
                key={asset.key}
                style={[styles.assetSelectRow, node.imageAssetKey === asset.key ? styles.assetSelectRowActive : null]}
                onPress={() => patchCreatedNode(node.nodeId, { imageAssetKey: asset.key })}>
                <Text style={styles.assetSelectTitle} numberOfLines={1}>
                  {asset.label}
                </Text>
                <Text style={styles.assetSelectMeta}>{asset.width}x{asset.height}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.label}>Resize mode</Text>
          <View style={styles.rowWrap}>
            {RESIZE_MODES.map((mode) => (
              <Pressable key={mode} style={[styles.chip, node.resizeMode === mode ? styles.chipActive : null]} onPress={() => patchCreatedNode(node.nodeId, { resizeMode: mode })}>
                <Text style={[styles.chipText, node.resizeMode === mode ? styles.chipTextActive : null]}>{mode}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      {node.kind === 'text' ? (
        <>
          <Text style={styles.label}>Text</Text>
          <TextInput value={node.text ?? ''} onChangeText={(text) => patchCreatedNode(node.nodeId, { text })} style={styles.input} />
          <View style={styles.row}>
            <TextInput
              value={String(node.fontSize ?? 20)}
              keyboardType="numeric"
              onChangeText={(text) => patchCreatedNode(node.nodeId, { fontSize: parseNumberInput(text, node.fontSize ?? 20) })}
              style={[styles.input, styles.flex]}
            />
            <TextInput value={node.textColor ?? '#243158'} onChangeText={(textColor) => patchCreatedNode(node.nodeId, { textColor })} style={[styles.input, styles.flex]} />
          </View>
        </>
      ) : null}
    </View>
  );
}

export function UiEditorOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const [taskIdInput, setTaskIdInput] = useState('');
  const [filterText, setFilterText] = useState('');
  const [assetFilterText, setAssetFilterText] = useState('');
  const [selectedAssetKey, setSelectedAssetKey] = useState(UI_EDITOR_ASSETS[0]?.key ?? '');
  const [statusText, setStatusText] = useState('');
  const gems = useUserStore((s) => s.gems);
  const addGems = useUserStore((s) => s.addGems);
  const taskRailSlots = useUserStore((s) => s.taskRailSlots);
  const completedStructuredTaskIds = useUserStore((s) => s.completedStructuredTaskIds);
  const energy = useEnergyStore((s) => s.current);
  const addEnergy = useEnergyStore((s) => s.addEnergy);
  const setEnergy = useEnergyStore((s) => s.setEnergy);
  const tickRecovery = useEnergyStore((s) => s.tickRecovery);
  const enabled = useUiEditorStore((s) => s.enabled);
  const composerMode = useUiEditorStore((s) => s.composerMode);
  const panelOpen = useUiEditorStore((s) => s.panelOpen);
  const selectedNodeId = useUiEditorStore((s) => s.selectedNodeId);
  const setRouteKey = useUiEditorStore((s) => s.setRouteKey);
  const toggleEnabled = useUiEditorStore((s) => s.toggleEnabled);
  const setComposerMode = useUiEditorStore((s) => s.setComposerMode);
  const setPanelOpen = useUiEditorStore((s) => s.setPanelOpen);
  const setDevicePresetKey = useUiEditorStore((s) => s.setDevicePresetKey);
  const addImageNodeForRoute = useUiEditorStore((s) => s.addImageNodeForRoute);
  const addTextNodeForRoute = useUiEditorStore((s) => s.addTextNodeForRoute);
  const resetCurrentRoute = useUiEditorStore((s) => s.resetCurrentRoute);
  const devicePresetKey = useUiEditorStore((s) => s.devicePresetKey);

  const routeKey = pathname || '/';
  const routeNodes = useCurrentRouteNodes(routeKey);
  const selectedNode = routeNodes.find((node) => node.nodeId === selectedNodeId) ?? null;
  const panelWidth = Math.min(640, Math.max(340, width - 24));

  useEffect(() => {
    setRouteKey(routeKey);
  }, [routeKey, setRouteKey]);

  const grantGems = (amount: number) => {
    addGems(amount);
    setStatusText(`已增加晶币 +${amount}`);
  };

  const grantEnergy = (amount: number) => {
    addEnergy(amount);
    setStatusText(`已增加体力 +${amount}`);
  };

  const fillEnergy = () => {
    tickRecovery();
    setEnergy(getEconomyConfig().MAX_ENERGY);
    setStatusText(`体力已补满到 ${getEconomyConfig().MAX_ENERGY}`);
  };

  const resetCurrentHomeTasks = async () => {
    const taskIds = [
      ...HOME_FALLBACK_TASK_IDS,
      ...taskRailSlots.map((slot) => slot.task_id),
    ].filter((taskId, index, list) => list.indexOf(taskId) === index);
    if (!taskIds.length) {
      setStatusText('当前没有可重置的任务');
      return;
    }

    try {
      const db = await openDatabaseAsync(getOckiDatabaseName());
      await Promise.all(
        taskIds.map(async (taskId) => {
          await db.runAsync(`DELETE FROM task_attempts WHERE task_id = ?`, [taskId]);
          await db.runAsync(`DELETE FROM task_progress_snapshots WHERE task_id = ?`, [taskId]);
        })
      );
      const taskIdSet = new Set(taskIds);
      useUserStore.setState({
        completedStructuredTaskIds: completedStructuredTaskIds.filter((taskId) => !taskIdSet.has(taskId)),
      });
      setStatusText(`已重置当前任务：${taskIds.length} 个`);
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.setTimeout(() => window.location.reload(), 180);
      } else {
        router.replace('/' as never);
      }
    } catch (error) {
      setStatusText(`任务重置失败：${error instanceof Error ? error.message : 'unknown error'}`);
    }
  };

  const filteredAssets = useMemo(() => {
    const query = assetFilterText.trim().toLowerCase();
    if (!query) return UI_EDITOR_ASSETS;
    return UI_EDITOR_ASSETS.filter((asset) =>
      `${asset.key} ${asset.label} ${asset.category} ${asset.recommendedUse}`.toLowerCase().includes(query)
    );
  }, [assetFilterText]);

  const filteredTasks = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    if (!query) return GM_TASK_CATALOG;
    return GM_TASK_CATALOG.filter((item) => item.searchText.includes(query));
  }, [filterText]);

  const layout = useMemo(
    () =>
      buildUiComposerLayout({
        routeKey,
        devicePresetKey,
        nodes: routeNodes,
      }),
    [devicePresetKey, routeKey, routeNodes]
  );
  const layoutJson = useMemo(() => `${JSON.stringify(layout, null, 2)}\n`, [layout]);
  const layoutErrors = useMemo(() => validateUiComposerLayout(layout), [layout]);

  const openTask = (taskId: string) => {
    if (!GM_TASK_ID_SET.has(taskId)) {
      setStatusText(`未找到任务 ID: ${taskId}`);
      return;
    }
    setTaskIdInput(taskId);
    setStatusText(`已打开任务: ${taskId}`);
    router.replace(`/(db)/demo-task?taskId=${encodeURIComponent(taskId)}&role=main` as never);
  };

  const copyExport = () => {
    const clipboard = (globalThis as { navigator?: { clipboard?: { writeText?: (text: string) => Promise<void> } } }).navigator?.clipboard;
    if (clipboard?.writeText) {
      void clipboard.writeText(layoutJson);
      setStatusText(`已复制 ${layout.nodes.length} 个节点的布局 JSON`);
      return;
    }
    setStatusText('当前平台不支持剪贴板，请使用导出文本框');
  };

  const downloadExport = () => {
    const ok = downloadJson(routeScreenFileName(layout.screenKey), layoutJson);
    setStatusText(ok ? `已下载 ${routeScreenFileName(layout.screenKey)}` : '当前平台不支持直接下载，请复制 JSON');
  };

  return (
    <View pointerEvents="box-none" style={styles.host}>
      <Pressable style={[styles.fab, enabled ? styles.fabOn : null, composerMode ? styles.fabComposer : null]} onPress={() => setPanelOpen(!panelOpen)}>
        <Text style={styles.fabText}>{composerMode ? 'UI' : enabled ? 'GM' : 'GM'}</Text>
      </Pressable>

      {panelOpen ? (
        <View style={[styles.panel, { width: panelWidth }]}>
          <ScrollView contentContainerStyle={styles.panelContent}>
            <View style={styles.rowBetween}>
              <View style={styles.flex}>
                <Text style={styles.h1}>OCKI GM / UI Composer</Text>
                <Text style={styles.sub}>Route: {routeKey}</Text>
              </View>
              <Pressable style={styles.secondaryButton} onPress={() => setPanelOpen(false)}>
                <Text style={styles.secondaryButtonText}>Close</Text>
              </Pressable>
            </View>

            <View style={styles.row}>
              <Pressable style={[styles.actionButton, enabled ? styles.actionButtonActive : null]} onPress={toggleEnabled}>
                <Text style={styles.actionButtonText}>{enabled ? 'Device preview on' : 'Open device preview'}</Text>
              </Pressable>
              <Pressable style={[styles.actionButton, composerMode ? styles.actionButtonActive : null]} onPress={() => setComposerMode(!composerMode)}>
                <Text style={styles.actionButtonText}>{composerMode ? 'Composer on' : 'Open composer'}</Text>
              </Pressable>
            </View>
            {statusText ? <Text style={styles.statusText}>{statusText}</Text> : null}

            <Text style={styles.sectionTitle}>GM Resources</Text>
            <View style={styles.gmStats}>
              <Text style={styles.gmStatText}>体力：{energy}</Text>
              <Text style={styles.gmStatText}>晶币：{gems}</Text>
            </View>
            <View style={styles.rowWrap}>
              <Pressable style={styles.actionButtonCompact} onPress={() => grantEnergy(10)}>
                <Text style={styles.actionButtonText}>体力 +10</Text>
              </Pressable>
              <Pressable style={styles.actionButtonCompact} onPress={() => grantEnergy(60)}>
                <Text style={styles.actionButtonText}>体力 +60</Text>
              </Pressable>
              <Pressable style={styles.actionButtonCompact} onPress={fillEnergy}>
                <Text style={styles.actionButtonText}>补满体力</Text>
              </Pressable>
              <Pressable style={styles.actionButtonCompact} onPress={() => grantGems(100)}>
                <Text style={styles.actionButtonText}>晶币 +100</Text>
              </Pressable>
              <Pressable style={styles.actionButtonCompact} onPress={() => grantGems(1000)}>
                <Text style={styles.actionButtonText}>晶币 +1000</Text>
              </Pressable>
            </View>
            <View style={styles.rowWrap}>
              <Pressable style={styles.dangerButtonWide} onPress={() => void resetCurrentHomeTasks()}>
                <Text style={styles.dangerButtonText}>当前任务重置</Text>
              </Pressable>
            </View>

            <Text style={styles.sectionTitle}>Device preset</Text>
            <View style={styles.rowWrap}>
              {UI_EDITOR_DEVICE_PRESETS.map((item) => (
                <Pressable key={item.key} style={[styles.chip, devicePresetKey === item.key ? styles.chipActive : null]} onPress={() => setDevicePresetKey(item.key)}>
                  <Text style={[styles.chipText, devicePresetKey === item.key ? styles.chipTextActive : null]}>{item.label}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>UI Composer</Text>
            <Text style={styles.sub}>Use real OCKI assets, drag nodes on the device canvas, then export layout JSON.</Text>
            <View style={styles.row}>
              <Pressable style={styles.actionButton} onPress={() => addImageNodeForRoute(routeKey, selectedAssetKey)}>
                <Text style={styles.actionButtonText}>Add image</Text>
              </Pressable>
              <Pressable style={styles.actionButton} onPress={() => addTextNodeForRoute(routeKey)}>
                <Text style={styles.actionButtonText}>Add text</Text>
              </Pressable>
              <Pressable style={styles.dangerButton} onPress={resetCurrentRoute}>
                <Text style={styles.dangerButtonText}>Reset</Text>
              </Pressable>
            </View>

            <TextInput value={assetFilterText} onChangeText={setAssetFilterText} placeholder="Filter assets" placeholderTextColor="#7D86A6" style={styles.input} />
            <View style={styles.assetList}>
              {filteredAssets.map((asset) => (
                <Pressable key={asset.key} style={[styles.assetRow, selectedAssetKey === asset.key ? styles.assetRowActive : null]} onPress={() => setSelectedAssetKey(asset.key)}>
                  <Text style={styles.assetTitle} numberOfLines={1}>
                    {asset.label}
                  </Text>
                  <Text style={styles.assetMeta} numberOfLines={1}>
                    {asset.key} | {asset.width}x{asset.height} | {asset.stretchable ? 'stretchable' : 'fixed'}
                  </Text>
                </Pressable>
              ))}
            </View>

            {selectedNode ? <NodeInspector node={selectedNode} /> : <Text style={styles.emptyText}>No node selected. Add or tap a node on the canvas.</Text>}

            <View style={styles.exportBox}>
              <View style={styles.rowBetween}>
                <View style={styles.flex}>
                  <Text style={styles.label}>Export JSON</Text>
                  <Text style={styles.sub}>
                    {layout.screenKey} | {layout.baseDevice} | {layout.nodes.length} nodes
                  </Text>
                </View>
                <View style={styles.rowTight}>
                  <Pressable style={styles.smallButton} onPress={copyExport}>
                    <Text style={styles.smallButtonText}>Copy</Text>
                  </Pressable>
                  <Pressable style={styles.smallButton} onPress={downloadExport}>
                    <Text style={styles.smallButtonText}>Download</Text>
                  </Pressable>
                </View>
              </View>
              {layoutErrors.length ? (
                <Text style={styles.errorText}>{layoutErrors.join('\n')}</Text>
              ) : (
                <Text style={styles.okText}>Layout passes in-app protocol checks.</Text>
              )}
              <TextInput value={layoutJson} multiline editable={false} style={styles.exportText} />
            </View>

            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>Task GM</Text>
            <View style={styles.row}>
              <TextInput
                value={taskIdInput}
                onChangeText={setTaskIdInput}
                placeholder="task_main_lost_pet_basic"
                placeholderTextColor="#7D86A6"
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.input, styles.flex]}
              />
              <Pressable style={styles.actionButtonCompact} onPress={() => openTask(taskIdInput.trim())}>
                <Text style={styles.actionButtonText}>Open</Text>
              </Pressable>
            </View>

            <TextInput value={filterText} onChangeText={setFilterText} placeholder="Filter tasks" placeholderTextColor="#7D86A6" style={styles.input} />
            <View style={styles.taskList}>
              {filteredTasks.slice(0, 24).map((task) => (
                <Pressable key={task.taskId} style={styles.taskRow} onPress={() => openTask(task.taskId)}>
                  <Text style={styles.taskTitle} numberOfLines={1}>
                    {task.title}
                  </Text>
                  <Text style={styles.taskMeta} numberOfLines={1}>
                    {task.taskId} | {task.taskType} | {task.region}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
  },
  fab: {
    position: 'absolute',
    right: 12,
    top: 64,
    minWidth: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#212446',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  fabOn: {
    backgroundColor: '#456BDB',
  },
  fabComposer: {
    backgroundColor: '#D95F24',
  },
  fabText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  panel: {
    position: 'absolute',
    right: 12,
    top: 56,
    bottom: 94,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#22284C',
    zIndex: 9998,
    elevation: 9998,
  },
  panelContent: {
    padding: 12,
    gap: 10,
  },
  h1: {
    fontSize: 18,
    fontWeight: '900',
    color: '#202647',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#202647',
  },
  sub: {
    color: '#647092',
    fontSize: 11,
    lineHeight: 15,
  },
  label: {
    fontSize: 12,
    color: '#202647',
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  rowTight: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  gmStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F6FF',
    borderWidth: 1,
    borderColor: '#DDE4F6',
  },
  gmStatText: {
    color: '#202647',
    fontSize: 12,
    fontWeight: '900',
  },
  flex: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD2E8',
    borderRadius: 7,
    minHeight: 36,
    paddingHorizontal: 10,
    color: '#202647',
    backgroundColor: '#F8FAFF',
  },
  actionButton: {
    flex: 1,
    minHeight: 36,
    borderRadius: 7,
    backgroundColor: '#456BDB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  actionButtonCompact: {
    minWidth: 82,
    minHeight: 36,
    borderRadius: 7,
    backgroundColor: '#456BDB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  actionButtonActive: {
    backgroundColor: '#D95F24',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
  secondaryButton: {
    minHeight: 34,
    borderRadius: 7,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#C9D0E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#2F365A',
    fontWeight: '800',
    fontSize: 12,
  },
  smallButton: {
    minHeight: 30,
    borderRadius: 6,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderColor: '#B7C1E1',
    backgroundColor: '#F5F7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallButtonActive: {
    backgroundColor: '#FFF0DB',
    borderColor: '#D95F24',
  },
  smallButtonText: {
    color: '#25305C',
    fontWeight: '800',
    fontSize: 11,
  },
  dangerButton: {
    minHeight: 30,
    borderRadius: 6,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderColor: '#F1B5A5',
    backgroundColor: '#FFF3EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerButtonWide: {
    minHeight: 36,
    borderRadius: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#F1B5A5',
    backgroundColor: '#FFF3EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerButtonText: {
    color: '#B43D20',
    fontWeight: '900',
    fontSize: 11,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#BBC4E2',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  chipActive: {
    borderColor: '#456BDB',
    backgroundColor: '#EDF2FF',
  },
  chipText: {
    fontSize: 10,
    color: '#2F365A',
  },
  chipTextActive: {
    color: '#244BB8',
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#E3E7F4',
    marginVertical: 2,
  },
  statusText: {
    color: '#244BB8',
    fontSize: 11,
    fontWeight: '700',
  },
  assetList: {
    maxHeight: 172,
    borderWidth: 1,
    borderColor: '#E1E5F2',
    borderRadius: 8,
    overflow: 'hidden',
  },
  assetRow: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F8',
  },
  assetRowActive: {
    backgroundColor: '#FFF3DF',
  },
  assetTitle: {
    color: '#202647',
    fontSize: 12,
    fontWeight: '900',
  },
  assetMeta: {
    color: '#687392',
    fontSize: 10,
  },
  inspector: {
    gap: 8,
    borderWidth: 1,
    borderColor: '#D8DEEF',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#FBFCFF',
  },
  nodeId: {
    color: '#687392',
    fontSize: 10,
  },
  metricGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  metricCell: {
    flex: 1,
  },
  metricLabel: {
    color: '#687392',
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 2,
  },
  metricInput: {
    borderWidth: 1,
    borderColor: '#CBD2E8',
    borderRadius: 6,
    height: 32,
    paddingHorizontal: 6,
    color: '#202647',
    backgroundColor: '#FFFFFF',
    fontSize: 12,
  },
  assetSelectList: {
    maxHeight: 128,
    borderWidth: 1,
    borderColor: '#E1E5F2',
    borderRadius: 7,
  },
  assetSelectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F8',
  },
  assetSelectRowActive: {
    backgroundColor: '#EDF2FF',
  },
  assetSelectTitle: {
    flex: 1,
    color: '#202647',
    fontSize: 11,
    fontWeight: '800',
  },
  assetSelectMeta: {
    color: '#687392',
    fontSize: 10,
  },
  emptyText: {
    color: '#687392',
    fontSize: 12,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#F8FAFF',
  },
  exportBox: {
    gap: 8,
    borderWidth: 1,
    borderColor: '#D8DEEF',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#F8FAFF',
  },
  exportText: {
    minHeight: 132,
    maxHeight: 220,
    borderWidth: 1,
    borderColor: '#CBD2E8',
    borderRadius: 6,
    padding: 8,
    color: '#202647',
    backgroundColor: '#FFFFFF',
    fontSize: 10,
  },
  okText: {
    color: '#20754F',
    fontSize: 11,
    fontWeight: '800',
  },
  errorText: {
    color: '#B43D20',
    fontSize: 11,
    fontWeight: '800',
  },
  taskList: {
    gap: 6,
  },
  taskRow: {
    borderWidth: 1,
    borderColor: '#D8DEEF',
    borderRadius: 8,
    padding: 8,
    backgroundColor: '#FFFFFF',
  },
  taskTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#202647',
  },
  taskMeta: {
    fontSize: 10,
    color: '#687392',
  },
});
