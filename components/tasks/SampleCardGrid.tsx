import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OckiTheme } from '@/constants/OckiTheme';
import type { TaskOption } from '@/lib/course/types';

export function SampleCardGrid({
  options,
  selectedIds,
  onToggle,
  multi,
}: {
  options: TaskOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  multi: boolean;
}) {
  const pageSize = options.length > 2 ? 2 : options.length;
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(options.length / Math.max(1, pageSize)));
  const visibleOptions = useMemo(
    () => options.slice(page * pageSize, page * pageSize + pageSize),
    [options, page, pageSize]
  );

  return (
    <View style={styles.wrap}>
      {visibleOptions.map((option, index) => {
        const selected = selectedIds.includes(option.id);
        const absoluteIndex = page * pageSize + index;
        return (
          <Pressable
            key={option.id}
            style={[styles.choiceBar, selected && styles.choiceBarOn]}
            onPress={() => onToggle(option.id)}>
            <View style={[styles.choiceIcon, selected && styles.choiceIconOn]}>
              <Text style={styles.choiceIndex}>{absoluteIndex + 1}</Text>
            </View>
            <Text style={styles.choiceText} numberOfLines={2}>
              {option.label}
            </Text>
            <Ionicons
              name={selected ? 'checkmark-circle' : multi ? 'add-circle-outline' : 'ellipse-outline'}
              size={22}
              color={OckiTheme.color.outlineStrong}
            />
          </Pressable>
        );
      })}
      {pages > 1 ? (
        <View style={styles.pagerRow}>
          <Text style={styles.pagerText}>
            {page + 1}/{pages} · 已选 {selectedIds.length}
          </Text>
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
    gap: 8,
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
  choiceBarOn: {
    backgroundColor: '#FFF0A8',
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
  choiceIconOn: {
    backgroundColor: '#8EDFA8',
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
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pagerText: {
    fontSize: 12,
    lineHeight: 16,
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
