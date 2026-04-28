import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { OckiCard } from '@/components/ui/OckiCard';
import { OckiTheme } from '@/constants/OckiTheme';

type Tone = 'white' | 'warm' | 'lavender' | 'mint' | 'blue' | 'yellow' | 'muted';

type Props = {
  title: string;
  body?: string;
  tone?: Tone;
  icon?: keyof typeof Ionicons.glyphMap;
  children?: ReactNode;
};

export function OckiInlineStateCard({
  title,
  body,
  tone = 'white',
  icon = 'sparkles-outline',
  children,
}: Props) {
  return (
    <OckiCard tone={tone} style={styles.card}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={20} color={OckiTheme.color.outlineStrong} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </OckiCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    alignItems: 'flex-start',
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700',
    color: OckiTheme.color.textSecondary,
  },
  actions: {
    width: '100%',
    marginTop: 4,
    gap: 10,
  },
});
