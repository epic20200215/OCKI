import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { EditableView } from '@/components/ui/editor/Editable';
import { OckiTheme, sketchCardShadow, thickBorder } from '@/constants/OckiTheme';

type Tone = 'white' | 'warm' | 'lavender' | 'mint' | 'blue' | 'yellow' | 'muted';

type Props = {
  children: ReactNode;
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
};

const toneMap: Record<Tone, string> = {
  white: OckiTheme.color.surfaceCard,
  warm: OckiTheme.color.surfaceWarm,
  lavender: OckiTheme.color.surfaceLavender,
  mint: OckiTheme.color.surfaceMint,
  blue: OckiTheme.color.surfaceBlue,
  yellow: OckiTheme.color.surfaceYellow,
  muted: OckiTheme.color.surfaceMuted,
};

export function OckiCard({ children, tone = 'white', style }: Props) {
  return (
    <EditableView editorKey={`ui.ocki-card.${tone}`} style={[styles.base, { backgroundColor: toneMap[tone] }, style]}>
      {children}
    </EditableView>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: OckiTheme.radius.card,
    padding: OckiTheme.spacing.cardPadding,
    ...thickBorder,
    ...sketchCardShadow,
  },
});
