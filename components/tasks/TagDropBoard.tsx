import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { OckiTheme } from '@/constants/OckiTheme';
import type { TaskOption } from '@/lib/course/types';

export function TagDropBoard({
  options,
  selectedIds,
  onToggle,
  selectedTitle,
  idleTitle,
}: {
  options: TaskOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  selectedTitle?: string;
  idleTitle?: string;
}) {
  const { t } = useTranslation();
  const selected = options.filter((option) => selectedIds.includes(option.id));
  const idle = options.filter((option) => !selectedIds.includes(option.id));
  const resolvedSelectedTitle = selectedTitle ?? t('taskWidgets.tag_selected_default');
  const resolvedIdleTitle = idleTitle ?? t('taskWidgets.tag_idle_default');
  const pageSize = idle.length > 2 ? 2 : idle.length;
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(idle.length / Math.max(1, pageSize)));
  const visibleIdle = useMemo(
    () => idle.slice(page * pageSize, page * pageSize + pageSize),
    [idle, page, pageSize]
  );

  return (
    <View style={styles.wrap}>
      <View style={styles.statusRow}>
        <View style={styles.statusIcon}>
          <Ionicons name="albums-outline" size={17} color={OckiTheme.color.outlineStrong} />
        </View>
        <View style={styles.statusTextWrap}>
          <Text style={styles.statusTitle} numberOfLines={1}>
            {resolvedSelectedTitle}
          </Text>
          <Text style={styles.statusMeta}>已放入 {selected.length} 条</Text>
        </View>
        {selected.slice(-2).map((option) => (
          <Pressable key={option.id} style={styles.selectedChip} onPress={() => onToggle(option.id)}>
            <Text style={styles.selectedChipText} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.choicePrompt} numberOfLines={1}>
        {resolvedIdleTitle}
      </Text>
      {visibleIdle.map((option, index) => (
        <Pressable key={option.id} style={styles.choiceBar} onPress={() => onToggle(option.id)}>
          <View style={styles.choiceIcon}>
            <Text style={styles.choiceIndex}>{page * Math.max(1, pageSize) + index + 1}</Text>
          </View>
          <Text style={styles.choiceText} numberOfLines={2}>
            {option.label}
          </Text>
          <Ionicons name="add-circle-outline" size={22} color={OckiTheme.color.outlineStrong} />
        </Pressable>
      ))}
      {pages > 1 ? (
        <View style={styles.pagerRow}>
          <Text style={styles.pagerText}>{page + 1}/{pages}</Text>
          <Pressable style={styles.pagerButton} onPress={() => setPage((value) => (value + 1) % pages)}>
            <Text style={styles.pagerButtonText}>换一组</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 7,
  },
  statusRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFF1A7',
    paddingHorizontal: 9,
    paddingVertical: 7,
    overflow: 'hidden',
  },
  statusIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTextWrap: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  statusMeta: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  selectedChip: {
    maxWidth: 58,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  selectedChipText: {
    fontSize: 10,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  choicePrompt: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
    color: OckiTheme.color.textSecondary,
  },
  choiceBar: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF8',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  choiceIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EAF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceIndex: {
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  choiceText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  pagerRow: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pagerText: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  pagerButton: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pagerButtonText: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
