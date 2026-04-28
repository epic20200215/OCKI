import { StyleSheet, Text, View } from 'react-native';

import { OckiTheme } from '@/constants/OckiTheme';

export function TaskTopBar({
  progressText,
  phaseText,
}: {
  progressText: string;
  phaseText: string;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{progressText}</Text>
      </View>
      <View style={[styles.badge, styles.phaseBadge]}>
        <Text style={styles.badgeText}>{phaseText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: OckiTheme.color.surfaceCard,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  phaseBadge: {
    backgroundColor: OckiTheme.color.surfaceYellow,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
