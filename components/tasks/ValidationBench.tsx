import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { OckiTheme } from '@/constants/OckiTheme';
import type { TaskOption } from '@/lib/course/types';

export function ValidationBench({
  options,
  onSelect,
}: {
  options: TaskOption[];
  onSelect: (id: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('taskWidgets.validation_title')}</Text>
        <Text style={styles.headerBody}>{t('taskWidgets.validation_body')}</Text>
      </View>
      {options.map((option, index) => (
        <Pressable
          key={option.id}
          style={[styles.card, index === 0 ? styles.cardWarm : styles.cardBlue]}
          onPress={() => onSelect(option.id)}>
          <View style={styles.cardTopRow}>
            <View style={styles.iconWrap}>
              <Ionicons
                name={index === 0 ? 'search-outline' : 'flask-outline'}
                size={18}
                color={OckiTheme.color.outlineStrong}
              />
            </View>
            <Text style={styles.kicker}>
              {index === 0
                ? t('taskWidgets.validation_priority')
                : t('taskWidgets.validation_candidate')}
            </Text>
          </View>
          <Text style={styles.title}>{option.label}</Text>
          <Text style={styles.cta}>{t('taskWidgets.validation_cta')}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  header: {
    borderRadius: 18,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#F2EEFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  headerBody: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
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
    backgroundColor: '#FFF0AE',
  },
  cardBlue: {
    backgroundColor: '#CFEFFF',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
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
