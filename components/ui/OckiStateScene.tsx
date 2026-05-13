import type { ReactNode } from 'react';
import { StyleSheet, View, type TextStyle } from 'react-native';


import { EditableImage, EditableText, EditableView } from '@/components/ui/editor/Editable';
import { OckiCard } from '@/components/ui/OckiCard';
import { ScreenScaffold } from '@/components/ui/ScreenScaffold';
import { SubPageHeader } from '@/components/ui/SubPageHeader';
import { OckiTheme } from '@/constants/OckiTheme';
import { OckiFontStyles } from '@/lib/theme/typography';

type Tone = 'white' | 'warm' | 'lavender' | 'mint' | 'blue' | 'yellow' | 'muted';

type Props = {
  badge?: string;
  title: string;
  body?: string;
  note?: string;
  tone?: Tone;
  children?: ReactNode;
  backTo?: string;
  showHeader?: boolean;
  mascotSize?: number;
  titleStyle?: TextStyle;
};


export function OckiStateScene({
  badge,
  title,
  body,
  note,
  tone = 'white',
  children,
  backTo,
  showHeader = true,
  mascotSize = 108,
  titleStyle,
}: Props) {


  return (
    <ScreenScaffold scroll={false}>
      {showHeader ? <SubPageHeader backTo={backTo} /> : null}
      <View style={styles.wrap}>
        <OckiCard tone={tone} style={styles.card}>
          <EditableView editorKey="state-scene.v2.mascot-wrap" style={styles.mascotWrap}>
            <EditableImage
              editorKey="state-scene.v2.mascot-image"

              source={require('../../assets/images/ocki-small.png')}
              style={[styles.mascotImage, { width: mascotSize, height: mascotSize }]}
              defaultAssetKey="ocki-small"
              resizeMode="contain"
            />
          </EditableView>

          {badge ? (
            <EditableText editorKey="state-scene.v2.badge" style={styles.badge}>
              {badge}
            </EditableText>
          ) : null}
          <EditableText editorKey="state-scene.v2.title" style={[styles.title, titleStyle]}>
            {title}
          </EditableText>

          {body ? (
            <EditableText editorKey="state-scene.v2.body" style={styles.body}>
              {body}
            </EditableText>
          ) : null}
          {children ? (
            <EditableView editorKey="state-scene.v2.content" style={styles.content}>
              {children}
            </EditableView>
          ) : null}
          {note ? (
            <EditableText editorKey="state-scene.v2.note" style={styles.note}>
              {note}
            </EditableText>
          ) : null}

        </OckiCard>
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  card: {
    alignItems: 'center',
  },
  mascotWrap: {
    marginTop: -4,
    marginBottom: 8,
  },
  mascotImage: {
    width: 108,
    height: 108,
  },
  badge: {
    ...OckiFontStyles.fontCartoon,
    alignSelf: 'center',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: OckiTheme.color.surfaceCard,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    color: OckiTheme.color.moodAiAccent,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 10,
  },
  title: {
    ...OckiFontStyles.fontStory,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
  },
  body: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 23,
    color: OckiTheme.color.textSecondary,
    fontWeight: '700',
    textAlign: 'center',
  },
  content: {
    width: '100%',
    marginTop: 18,
    gap: 12,
  },
  note: {
    marginTop: 14,
    fontSize: 12,
    lineHeight: 18,
    color: OckiTheme.color.textSecondary,
    textAlign: 'center',
  },
});
