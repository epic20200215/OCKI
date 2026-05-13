import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { MotionPressable } from '@/components/ui/OckiMotion';
import { EditableText, EditableView } from '@/components/ui/editor/Editable';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { OckiFontStyles } from '@/lib/theme/typography';


type Props = {
  title?: string;
  backTo?: string;
  reserveTitleSpace?: boolean;
};

export function SubPageHeader({ title, backTo, reserveTitleSpace = false }: Props) {

  const router = useRouter();
  const { t } = useTranslation();

  const goBack = () => {
    if (backTo) {
      router.push(backTo as never);
      return;
    }
    router.back();
  };


  return (
    <View style={styles.wrap}>
      <View style={styles.backRow}>
        <EditableView editorKey="sub-page-header.back-btn" style={styles.backBtn}>
          <MotionPressable
            style={styles.innerBackBtn}
            onPressIn={() => void playUiTap()}
            onPress={goBack}>
            <View style={styles.backContent}>
              <View style={styles.backIconWrap}>
                <Ionicons name="chevron-back" size={18} color={OckiTheme.color.outlineStrong} />
              </View>
              <View style={styles.backTextWrap}>
                <EditableText editorKey="sub-page-header.back-text" style={styles.backText}>
                  {t('resultDetail.back')}
                </EditableText>
              </View>
            </View>
          </MotionPressable>
        </EditableView>
      </View>

      {title ? (
        <EditableText editorKey="sub-page-header.title" numberOfLines={1} style={styles.title}>
          {title}
        </EditableText>
      ) : reserveTitleSpace ? (
        <View style={styles.titleSpacer} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 30,
    marginBottom: 14,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  backBtn: {
    minWidth: 84,
    height: 40,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1A2442',
    shadowOpacity: 0.15,
    shadowRadius: 0,
    shadowOffset: { width: 2, height: 3 },
    elevation: 3,
  },
  innerBackBtn: {
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: '100%',
  },
  backIconWrap: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTextWrap: {
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    ...OckiFontStyles.fontCartoon,
    fontSize: 18,
    lineHeight: 20,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    textAlign: 'center',
  },
  title: {
    ...OckiFontStyles.fontTitle,
    marginTop: 8,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  titleSpacer: {
    height: 36,
  },
});
