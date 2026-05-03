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
      <View style={styles.briefRow}>
        <Ionicons name="scan-outline" size={17} color={OckiTheme.color.outlineStrong} />
        <Text style={styles.briefText} numberOfLines={2}>
          {t('taskWidgets.validation_body')}
        </Text>
      </View>
      {options.slice(0, 3).map((option, index) => (
        <Pressable
          key={option.id}
          style={[styles.choiceBar, index === 0 && styles.choiceBarPriority]}
          onPress={() => onSelect(option.id)}>
          <View style={[styles.choiceIcon, index === 0 && styles.choiceIconPriority]}>
            <Ionicons
              name={index === 0 ? 'search-outline' : 'flask-outline'}
              size={17}
              color={OckiTheme.color.outlineStrong}
            />
          </View>
          <View style={styles.choiceTextWrap}>
            <Text style={styles.kicker}>
              {index === 0
                ? t('taskWidgets.validation_priority')
                : t('taskWidgets.validation_candidate')}
            </Text>
            <Text style={styles.title} numberOfLines={2}>
              {option.label}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={OckiTheme.color.outlineStrong} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  briefRow: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#F2EEFF',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  briefText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  choiceBar: {
    minHeight: 58,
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
  choiceBarPriority: {
    backgroundColor: '#FFF1A7',
  },
  choiceIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EAF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceIconPriority: {
    backgroundColor: '#8EDFA8',
  },
  choiceTextWrap: {
    flex: 1,
    gap: 2,
  },
  kicker: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  title: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
});
