import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { OckiTheme } from '@/constants/OckiTheme';
import type { TaskOption } from '@/lib/course/types';

export function StrategyChoiceCards({
  options,
  onSelect,
}: {
  options: TaskOption[];
  onSelect: (id: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.wrap}>
      {options.map((option, index) => (
        <Pressable
          key={option.id}
          style={[styles.card, index === 0 ? styles.cardWarm : styles.cardBlue]}
          onPress={() => onSelect(option.id)}>
          <Text style={styles.kicker}>
            {index === 0
              ? t('taskWidgets.strategy_recommended')
              : t('taskWidgets.strategy_candidate')}
          </Text>
          <Text style={styles.title}>{option.label}</Text>
          <Text style={styles.cta}>{t('taskWidgets.strategy_cta')}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  card: {
    borderRadius: 24,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 8,
  },
  cardWarm: {
    backgroundColor: OckiTheme.color.surfaceWarm,
  },
  cardBlue: {
    backgroundColor: OckiTheme.color.surfaceBlue,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  cta: {
    fontSize: 13,
    fontWeight: '800',
    color: OckiTheme.color.outlineStrong,
  },
});
