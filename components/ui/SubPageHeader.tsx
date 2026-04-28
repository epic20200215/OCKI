import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { MotionPressable } from '@/components/ui/OckiMotion';
import { EditableText, EditableView } from '@/components/ui/editor/Editable';
import { OckiTheme } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';


type Props = {
  title?: string;
  backTo?: string;
};

export function SubPageHeader({ title, backTo }: Props) {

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
      <EditableView editorKey="sub-page-header.back-btn" style={styles.backBtn}>
        <MotionPressable
          style={styles.innerBackBtn}
          onPressIn={() => void playUiTap()}
          onPress={goBack}>

          <Ionicons name="chevron-back" size={18} color={OckiTheme.color.outlineStrong} />
          <EditableText editorKey="sub-page-header.back-text" style={styles.backText}>
            {t('resultDetail.back')}
          </EditableText>
        </MotionPressable>
      </EditableView>

      {title ? (
        <>
          <EditableText editorKey="sub-page-header.title" numberOfLines={1} style={styles.title}>
            {title}
          </EditableText>
          <EditableView editorKey="sub-page-header.side-ghost" style={styles.sideGhost}>
            <View />
          </EditableView>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  backBtn: {
    minWidth: 84,
    height: 38,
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
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  backText: {
    fontSize: 14,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  sideGhost: {
    width: 84,
  },
});
