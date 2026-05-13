import {
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { MotionPressable } from '@/components/ui/OckiMotion';
import { EditableText, EditableView } from '@/components/ui/editor/Editable';
import { OckiTheme, sketchCardShadow, thickBorder } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { OckiFontStyles } from '@/lib/theme/typography';

type Props = Omit<PressableProps, 'style'> & {
  title: string;
  disabled?: boolean;
  tone?: 'primary' | 'outline';
  style?: StyleProp<ViewStyle>;
  tactileFeedback?: boolean;
  editorKey?: string;
};

export function PrimaryButton({
  title,
  disabled,
  tone = 'primary',
  style,
  tactileFeedback = true,
  onPressIn,
  editorKey,
  ...rest
}: Props) {
  const outline = tone === 'outline';
  const nodeKey = editorKey ?? `primary-button.${title}`;

  return (
    <EditableView editorKey={nodeKey}>
      <MotionPressable
        accessibilityRole="button"
        disabled={disabled}
        onPressIn={(e) => {
          if (tactileFeedback && !disabled) void playUiTap();
          onPressIn?.(e);
        }}
        style={[
          styles.base,
          outline ? styles.outlineBase : styles.primaryBase,
          disabled && styles.disabled,
          style,
        ]}
        {...rest}>
        <EditableText editorKey={`${nodeKey}.label`} style={[styles.label, outline && styles.outlineLabel]}>
          {title}
        </EditableText>
      </MotionPressable>
    </EditableView>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: OckiTheme.touchTarget.minHeight,
    borderRadius: OckiTheme.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: OckiTheme.spacing.module,
    ...thickBorder,
    ...sketchCardShadow,
  },
  primaryBase: {
    backgroundColor: OckiTheme.color.brandPrimary,
  },
  outlineBase: {
    backgroundColor: OckiTheme.color.surfaceCard,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    ...OckiFontStyles.fontCartoon,
    color: '#FFFFFF',
    fontSize: OckiTheme.fontSize.h3,
    fontWeight: '800',
  },
  outlineLabel: {
    color: OckiTheme.color.outlineStrong,
  },
});
