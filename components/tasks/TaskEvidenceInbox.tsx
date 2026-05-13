import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { ScenePanelEntrance, SceneStackItemEntrance } from '@/components/tasks/TaskSceneMotion';
import { OckiTheme } from '@/constants/OckiTheme';
import { startLoopingUiSound, stopUiSound } from '@/lib/audio/sfx';
import { playUiEvent } from '@/lib/audio/uiEvents';
import type { TaskInteractionPayload } from '@/lib/course/types';
import { getNpcProfile } from '@/lib/npc/npcProfiles';
import { OckiFontFamily } from '@/lib/theme/typography';

const CALL_PANEL_BG = require('../../assets/images/generated/task-exclusive/task_common/incoming-call/incoming-call-panel-bg.png');
const CALL_AVATAR_FRAME = require('../../assets/images/generated/task-exclusive/task_common/incoming-call/incoming-call-avatar-frame.png');
const CALL_NAME_FRAME = require('../../assets/images/generated/task-exclusive/task_common/incoming-call/incoming-call-name-frame.png');
const CALL_ANSWER_BUTTON = require('../../assets/images/generated/task-exclusive/task_common/incoming-call/incoming-call-answer-button.png');
const USE_NATIVE_DRIVER = process.env.EXPO_OS !== 'web';

const NPC_AVATARS: Record<string, number> = {
  npc_yaya: require('../../assets/images/generated/common/npcs/npc_yaya.png'),
  npc_ahe: require('../../assets/images/generated/common/npcs/npc_ahe.png'),
  npc_guoguo: require('../../assets/images/generated/common/npcs/npc_guoguo.png'),
  npc_milo: require('../../assets/images/generated/common/npcs/npc_milo.png'),
  npc_maimai: require('../../assets/images/generated/common/npcs/npc_maimai.png'),
  npc_ocki: require('../../assets/images/generated/common/npcs/npc_ocki.png'),
};

type Props = {
  onAccept?: () => void;
  payload: TaskInteractionPayload;
  triggerKey?: number;
};

function rect(scale: number, x: number, y: number, width: number, height: number) {
  return {
    height: Math.round(height * scale),
    left: Math.round(x * scale),
    top: Math.round(y * scale),
    width: Math.round(width * scale),
  };
}

export function TaskEvidenceInbox({ onAccept, payload, triggerKey = 0 }: Props) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const shake = useRef(new Animated.Value(0)).current;
  const firstItem = payload.items[0];
  const firstNpcId = payload.items.find((item) => item.npc_id)?.npc_id;
  const profile = firstNpcId ? getNpcProfile(firstNpcId) : null;
  const isIncomingCall = payload.mode === 'incoming_call';
  const iconName =
    payload.mode === 'incoming_call'
      ? 'call-outline'
      : payload.mode === 'broadcast'
        ? 'megaphone-outline'
        : 'mail-open-outline';
  const callerName = profile?.displayName ?? payload.source_label ?? t(`taskWidgets.capture_mode_${payload.mode}`);
  const title = payload.title ?? firstItem?.title ?? t(`taskWidgets.capture_mode_${payload.mode}`);
  const body = payload.body ?? firstItem?.body;
  const avatarSource = firstNpcId ? NPC_AVATARS[firstNpcId] : null;
  const scale = Math.min(1, Math.max(0.92, (width - 8) / 393));
  const buttonRotate = shake.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-8deg', '8deg'],
  });

  useEffect(() => {
    if (!isIncomingCall) return undefined;

    void startLoopingUiSound('call_incoming');

    const shakeOne = () => [
      Animated.timing(shake, {
        toValue: -1,
        duration: 42,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(shake, {
        toValue: 1,
        duration: 84,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(shake, {
        toValue: 0,
        duration: 42,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ];
    const animation = Animated.loop(
      Animated.sequence([...shakeOne(), ...shakeOne(), ...shakeOne(), Animated.delay(1000)])
    );
    animation.start();

    return () => {
      animation.stop();
      shake.stopAnimation();
      shake.setValue(0);
      void stopUiSound('call_incoming');
    };
  }, [isIncomingCall, shake]);

  return (
    <ScenePanelEntrance triggerKey={triggerKey}>
      <View style={[styles.wrap, isIncomingCall && styles.phoneWrap]}>
        <SceneStackItemEntrance triggerKey={triggerKey}>
          {isIncomingCall ? (
            <View style={[styles.callRoot, { width: 393 * scale, height: 480 * scale }]}>
              <ImageBackground
                source={CALL_PANEL_BG}
                resizeMode="stretch"
                style={[styles.absolute, rect(scale, 56, 0, 281, 480)]}
              />
              <ImageBackground
                source={CALL_AVATAR_FRAME}
                resizeMode="contain"
                style={[styles.absolute, rect(scale, 105, 34, 183, 183)]}
              />
              <View style={[styles.avatarClip, rect(scale, 115, 53, 160, 160), { borderRadius: 80 * scale }]}>
                {avatarSource ? (
                  <Image source={avatarSource} style={styles.fill} resizeMode="cover" />
                ) : (
                  <Ionicons name={iconName} size={36 * scale} color={OckiTheme.color.outlineStrong} />
                )}
              </View>

              <ImageBackground
                source={CALL_NAME_FRAME}
                resizeMode="stretch"
                style={[styles.absolute, rect(scale, 127, 247, 139, 31)]}
              />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
                style={[styles.callName, rect(scale, 130, 238, 133, 43), { fontSize: 31 * scale, lineHeight: 43 * scale }]}>
                {callerName}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.callStatus,
                  rect(scale, 124, 289, 145, 34),
                  { fontSize: 23 * scale, lineHeight: 34 * scale },
                ]}>
                来电中...
              </Text>

              <Animated.View
                style={[
                  styles.answerButtonMotion,
                  rect(scale, 151, 327, 92, 92),
                  { transform: [{ rotate: buttonRotate }] },
                ]}>
                <Pressable
                  accessibilityLabel="接听电话"
                  accessibilityRole="button"
                  onPress={() => {
                    void stopUiSound('call_incoming');
                    void playUiEvent('tap');
                    onAccept?.();
                  }}
                  style={styles.fill}>
                  <Image source={CALL_ANSWER_BUTTON} resizeMode="contain" style={styles.fill} />
                </Pressable>
              </Animated.View>

              <Text
                numberOfLines={1}
                style={[
                  styles.answerLabel,
                  rect(scale, 154, 423, 86, 28),
                  { fontSize: 20 * scale, lineHeight: 28 * scale },
                ]}>
                接听
              </Text>
            </View>
          ) : (
            <View style={styles.callCard}>
              <View style={styles.iconWrap}>
                <Ionicons name={iconName} size={21} color={OckiTheme.color.outlineStrong} />
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.sourceLine} numberOfLines={1}>
                  {callerName}
                </Text>
                <Text style={styles.title} numberOfLines={1}>
                  {title}
                </Text>
                {body ? (
                  <Text style={styles.body} numberOfLines={2}>
                    {body}
                  </Text>
                ) : null}
              </View>
            </View>
          )}
        </SceneStackItemEntrance>
        {!isIncomingCall && payload.items.length > 1 ? (
          <Text style={styles.moreText}>另有 {payload.items.length - 1} 条线索已放入证据箱</Text>
        ) : null}
      </View>
    </ScenePanelEntrance>
  );
}

const styles = StyleSheet.create({
  absolute: {
    position: 'absolute',
  },
  answerButtonMotion: {
    position: 'absolute',
  },
  answerLabel: {
    color: '#4B2E15',
    fontFamily: OckiFontFamily.cartoon,
    fontWeight: '900',
    position: 'absolute',
    textAlign: 'center',
    textShadowColor: '#FFF0C8',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  avatarClip: {
    alignItems: 'center',
    backgroundColor: '#F9C765',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'absolute',
  },
  body: {
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  callCard: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FFFDF8',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  callName: {
    color: '#4B2E15',
    fontFamily: OckiFontFamily.cartoon,
    fontWeight: '900',
    position: 'absolute',
    textAlign: 'center',
    textShadowColor: '#F4D48E',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  callRoot: {
    position: 'relative',
  },
  callStatus: {
    color: '#8E6A40',
    fontFamily: OckiFontFamily.cartoon,
    fontWeight: '900',
    position: 'absolute',
    textAlign: 'center',
    textShadowColor: '#FFF4DA',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  fill: {
    height: '100%',
    width: '100%',
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 3,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#EAF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '800',
    color: OckiTheme.color.textSecondary,
  },
  phoneWrap: {
    alignItems: 'center',
  },
  sourceLine: {
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '900',
    color: OckiTheme.color.moodAiAccent,
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: OckiFontFamily.uiBold,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
  },
  wrap: {
    gap: 6,
  },
});
