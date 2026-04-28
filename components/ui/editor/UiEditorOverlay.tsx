import { usePathname, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { UI_EDITOR_DEVICE_PRESETS } from '@/lib/ui-editor/devicePresets';
import { useUiEditorStore } from '@/lib/ui-editor/store';
import { GM_TASK_CATALOG, GM_TASK_ID_SET } from '@/lib/ui-editor/taskCatalog';

export function UiEditorOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const [taskIdInput, setTaskIdInput] = useState('');
  const [filterText, setFilterText] = useState('');
  const [statusText, setStatusText] = useState('');
  const enabled = useUiEditorStore((s) => s.enabled);
  const panelOpen = useUiEditorStore((s) => s.panelOpen);
  const setRouteKey = useUiEditorStore((s) => s.setRouteKey);
  const toggleEnabled = useUiEditorStore((s) => s.toggleEnabled);
  const setPanelOpen = useUiEditorStore((s) => s.setPanelOpen);
  const setDevicePresetKey = useUiEditorStore((s) => s.setDevicePresetKey);
  const devicePresetKey = useUiEditorStore((s) => s.devicePresetKey);

  const routeKey = pathname || '/';
  const panelWidth = Math.min(560, Math.max(320, width - 24));

  useEffect(() => {
    setRouteKey(routeKey);
  }, [routeKey, setRouteKey]);

  const filteredTasks = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    if (!query) return GM_TASK_CATALOG;
    return GM_TASK_CATALOG.filter((item) => item.searchText.includes(query));
  }, [filterText]);

  const openTask = (taskId: string) => {
    if (!GM_TASK_ID_SET.has(taskId)) {
      setStatusText(`未找到任务 ID：${taskId}`);
      return;
    }

    setTaskIdInput(taskId);
    setStatusText(`已打开任务：${taskId}`);
    router.replace(`/demo-task?taskId=${encodeURIComponent(taskId)}&role=main` as never);
  };

  const handleOpenTask = () => {
    openTask(taskIdInput.trim());
  };

  return (
    <View pointerEvents="box-none" style={styles.host}>
      <Pressable style={[styles.fab, enabled ? styles.fabOn : null]} onPress={() => setPanelOpen(!panelOpen)}>
        <Text style={styles.fabText}>{enabled ? 'GM-ON' : 'GM'}</Text>
      </Pressable>

      {panelOpen ? (
        <View style={[styles.panel, { width: panelWidth }]}>
          <ScrollView contentContainerStyle={styles.panelContent}>
            <Text style={styles.h1}>GM 工具</Text>
            <Text style={styles.sub}>当前页面：{routeKey}</Text>
            <Text style={styles.sub}>任务管理表直接读取 `tasks.json` 和配置，后续任务调整会自动反映。</Text>

            <View style={styles.row}>
              <Pressable style={[styles.actionBtn, enabled ? styles.actionBtnActive : null]} onPress={toggleEnabled}>
                <Text style={styles.actionBtnText}>{enabled ? '关闭分辨率预览' : '开启分辨率预览'}</Text>
              </Pressable>
              <Pressable style={styles.secondaryBtn} onPress={() => setPanelOpen(false)}>
                <Text style={styles.secondaryBtnText}>收起面板</Text>
              </Pressable>
            </View>
            {statusText ? <Text style={styles.statusText}>{statusText}</Text> : null}

            <Text style={styles.label}>分辨率切换</Text>
            <View style={styles.rowWrap}>
              {UI_EDITOR_DEVICE_PRESETS.map((item) => (
                <Pressable
                  key={item.key}
                  style={[styles.chip, devicePresetKey === item.key ? styles.chipActive : null]}
                  onPress={() => setDevicePresetKey(item.key)}>
                  <Text style={[styles.chipText, devicePresetKey === item.key ? styles.chipTextActive : null]}>
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>任务直达测试</Text>
            <View style={styles.row}>
              <TextInput
                value={taskIdInput}
                onChangeText={setTaskIdInput}
                placeholder="输入任务 ID，例如 task_main_lost_pet_basic"
                placeholderTextColor="#7D86A6"
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.input, styles.flexInput]}
              />
              <Pressable style={styles.actionBtnCompact} onPress={handleOpenTask}>
                <Text style={styles.actionBtnText}>进入测试</Text>
              </Pressable>
            </View>

            <Text style={styles.label}>任务管理表</Text>
            <TextInput
              value={filterText}
              onChangeText={setFilterText}
              placeholder="按任务 ID / 标题 / 区域 / 类型筛选"
              placeholderTextColor="#7D86A6"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
            />
            <Text style={styles.sub}>共 {GM_TASK_CATALOG.length} 个任务，当前筛出 {filteredTasks.length} 个。</Text>

            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, styles.colId]}>任务 ID</Text>
              <Text style={[styles.tableHeaderText, styles.colType]}>类型</Text>
              <Text style={[styles.tableHeaderText, styles.colBadge]}>许可证</Text>
              <Text style={[styles.tableHeaderText, styles.colDifficulty]}>真实难度</Text>
            </View>

            <View style={styles.tableList}>
              {filteredTasks.map((task) => (
                <Pressable key={task.taskId} style={styles.taskRow} onPress={() => openTask(task.taskId)}>
                  <View style={styles.tableTopRow}>
                    <Text style={[styles.tableValue, styles.colId]} numberOfLines={1}>
                      {task.taskId}
                    </Text>
                    <Text style={[styles.tableValue, styles.colType]}>{task.taskType}</Text>
                    <Text style={[styles.tableValue, styles.colBadge]}>{task.licenseDifficulty}</Text>
                    <Text style={[styles.tableValue, styles.colDifficulty]} numberOfLines={1}>
                      {task.realDifficulty}
                    </Text>
                  </View>

                  <Text style={styles.taskTitle} numberOfLines={1}>
                    {task.title}
                  </Text>
                  <Text style={styles.taskMeta} numberOfLines={1}>
                    区域：{task.region} | 主题：{task.topic}
                  </Text>
                  <Text style={styles.taskMeta} numberOfLines={1}>
                    奖励：{task.rewardSummary}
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
    backgroundColor: '#5B83FF',
  },
  fabText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  panel: {
    position: 'absolute',
    right: 12,
    top: 56,
    bottom: 94,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#212446',
    zIndex: 110,
  },
  panelContent: {
    padding: 12,
    gap: 10,
  },
  h1: {
    fontSize: 18,
    fontWeight: '900',
    color: '#212446',
  },
  sub: {
    color: '#666666',
    fontSize: 12,
  },
  label: {
    fontSize: 12,
    color: '#212446',
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBCEDF',
    borderRadius: 8,
    minHeight: 36,
    paddingHorizontal: 10,
    color: '#1F2444',
    backgroundColor: '#F8F9FD',
  },
  flexInput: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#BBC1DD',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipActive: {
    borderColor: '#5B83FF',
    backgroundColor: '#EDF2FF',
  },
  chipText: {
    fontSize: 11,
    color: '#2F355C',
  },
  chipTextActive: {
    color: '#2141AA',
    fontWeight: '700',
  },
  actionBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: 8,
    backgroundColor: '#4B73EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnCompact: {
    minWidth: 92,
    minHeight: 36,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#4B73EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnActive: {
    backgroundColor: '#385FD6',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  secondaryBtn: {
    minWidth: 92,
    minHeight: 36,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#BBC1DD',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  secondaryBtnText: {
    color: '#2F355C',
    fontWeight: '700',
    fontSize: 12,
  },
  statusText: {
    color: '#2E5BE0',
    fontSize: 11,
  },
  tableHeader: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
  },
  tableHeaderText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#23325A',
  },
  tableList: {
    gap: 8,
  },
  taskRow: {
    borderWidth: 1,
    borderColor: '#D4DBF2',
    borderRadius: 12,
    padding: 10,
    gap: 4,
    backgroundColor: '#FAFBFF',
  },
  tableTopRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tableValue: {
    fontSize: 11,
    color: '#243158',
    fontWeight: '700',
  },
  colId: {
    flex: 2.4,
  },
  colType: {
    flex: 0.8,
  },
  colBadge: {
    flex: 0.8,
  },
  colDifficulty: {
    flex: 1.8,
  },
  taskTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1F2444',
  },
  taskMeta: {
    fontSize: 11,
    color: '#5A6386',
  },
});
