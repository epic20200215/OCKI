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
  return (
    <View style={styles.grid}>
      {options.map((option, index) => {
        const selected = selectedIds.includes(option.id);
        return (
          <Pressable
            key={option.id}
            style={[styles.card, selected && styles.cardOn]}
            onPress={() => onToggle(option.id)}>
            <Text style={styles.indexPill}>{String(index + 1).padStart(2, '0')}</Text>
            <Text style={styles.cardText}>{option.label}</Text>
            <View style={[styles.check, selected && styles.checkOn]}>
              <Text style={styles.checkText}>{selected ? '✓' : multi ? '+' : ''}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  cardOn: {
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  indexPill: {
    width: 34,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  cardText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: {
    backgroundColor: '#FFFFFF',
  },
  checkText: {
    fontSize: 13,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
