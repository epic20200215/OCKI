import Ionicons from '@expo/vector-icons/Ionicons';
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

  return (
    <View style={styles.wrap}>
      <View style={[styles.bucket, styles.bucketSelected]}>
        <View style={styles.bucketHeader}>
          <Text style={styles.bucketTitle}>{resolvedSelectedTitle}</Text>
          <Text style={styles.bucketMeta}>
            {t('taskWidgets.tag_count', { count: selected.length })}
          </Text>
        </View>
        <View style={styles.chipWrap}>
          {selected.length ? (
            selected.map((option) => (
              <Pressable
                key={option.id}
                style={[styles.chip, styles.chipSelected]}
                onPress={() => onToggle(option.id)}>
                <Text style={styles.chipText}>{option.label}</Text>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={OckiTheme.color.outlineStrong}
                />
              </Pressable>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>{t('taskWidgets.tag_empty')}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.bucket}>
        <View style={styles.bucketHeader}>
          <Text style={styles.bucketTitle}>{resolvedIdleTitle}</Text>
          <Text style={styles.bucketMeta}>
            {t('taskWidgets.tag_count', { count: idle.length })}
          </Text>
        </View>
        <View style={styles.chipWrap}>
          {idle.map((option) => (
            <Pressable key={option.id} style={styles.chip} onPress={() => onToggle(option.id)}>
              <Text style={styles.chipText}>{option.label}</Text>
              <Ionicons name="add-circle-outline" size={18} color={OckiTheme.color.outlineStrong} />
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  bucket: {
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF6',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  bucketSelected: {
    backgroundColor: '#FFF1A7',
  },
  bucketHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bucketTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  bucketMeta: {
    fontSize: 12,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  chipWrap: {
    gap: 8,
  },
  chip: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  chipSelected: {
    backgroundColor: '#FFF8D6',
  },
  chipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  emptyState: {
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: '#FFF9D9',
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
});
