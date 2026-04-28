import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { OckiTheme } from '@/constants/OckiTheme';
import type { QualityTier } from '@/lib/course/quality';

const SEGMENTS: { key: QualityTier; labelKey: string; backgroundColor: string }[] = [
  { key: 'poor', labelKey: 'taskWidgets.quality_poor', backgroundColor: '#FFD0B3' },
  { key: 'normal', labelKey: 'taskWidgets.quality_normal', backgroundColor: '#FFE48E' },
  { key: 'excellent', labelKey: 'taskWidgets.quality_excellent', backgroundColor: '#BFEFC4' },
];

export function AiQualityProgressBar({
  tier,
  errorCount,
}: {
  tier: QualityTier;
  errorCount: number;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.wrap}>
      <View style={styles.segmentRow}>
        {SEGMENTS.map((segment) => {
          const active = segment.key === tier;
          return (
            <View
              key={segment.key}
              style={[
                styles.segment,
                { backgroundColor: segment.backgroundColor },
                active && styles.segmentActive,
              ]}>
              <Text style={styles.segmentLabel}>{t(segment.labelKey as never)}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.metaText}>
        {t('taskWidgets.quality_error_count', { count: errorCount })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segment: {
    flex: 1,
    minHeight: 62,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    opacity: 0.72,
  },
  segmentActive: {
    opacity: 1,
    transform: [{ translateY: -2 }],
  },
  segmentLabel: {
    fontSize: 17,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  metaText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
});
