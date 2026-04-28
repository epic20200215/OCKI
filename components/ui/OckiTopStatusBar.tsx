import { useRouter } from 'expo-router';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { OckiAvatar } from '@/components/art/OckiMascot';
import { OckiIcon, type OckiIconName } from '@/components/ui/OckiIcon';
import { MotionPressable } from '@/components/ui/OckiMotion';
import { OckiTheme, thickBorder } from '@/constants/OckiTheme';
import { playUiTap } from '@/lib/audio/uiFeedback';
import { useEnergyStore } from '@/lib/stores/energyStore';
import { useUserStore } from '@/lib/stores/userStore';



type TopBarProps = Record<string, never>;


function ResourcePill({
  icon,
  value,
  badgeText,
  onPress,
  style,
}: {
  icon: OckiIconName;
  value: string;
  badgeText?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <MotionPressable
      onPressIn={() => {
        if (onPress) void playUiTap();
      }}
      onPress={onPress}
      style={[styles.pill, style]}>
      <OckiIcon name={icon} size={15} />

      <Text style={styles.pillText}>{value}</Text>
      {badgeText ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badgeText}</Text>
        </View>
      ) : null}
    </MotionPressable>
  );
}


export function OckiTopStatusBar(_: TopBarProps) {

  const router = useRouter();
  const streak = useUserStore((s) => s.streak);
  const gems = useUserStore((s) => s.gems);
  const energy = useEnergyStore((s) => s.current);

  return (
    <View style={styles.row}>

      <MotionPressable
        style={styles.avatarWrap}
        onPressIn={() => void playUiTap()}
        onPress={() => router.push('/(db)/(tabs)/profile')}>

        <OckiAvatar size={44} variant="male" />
      </MotionPressable>

      <ResourcePill
        icon="streak"
        value={String(Math.min(999, streak))}
        onPress={() => router.push('/streak-calendar')}
        style={[styles.pillTiltA, styles.streakPill]}
      />



      <View style={styles.rightGroup}>
        <ResourcePill
          icon="gem"
          value={String(Math.min(9999, gems))}
          badgeText="+"
          onPress={undefined}
          style={styles.pillTiltB}
        />

        <ResourcePill
          icon="energy"
          value={String(Math.min(999, energy))}
          badgeText="+"
          onPress={() => router.push('/energy-low')}
          style={styles.pillTiltA}
        />

      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
    width: '100%',
  },

  avatarWrap: {

    borderRadius: 24,
    transform: [{ rotate: '-2deg' }],
  },
  streakPill: { marginLeft: 10 },
  rightGroup: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  pill: {
    minWidth: 78,
    height: 38,

    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    position: 'relative',
    paddingHorizontal: 10,
    ...thickBorder,
    shadowColor: '#1A2442',
    shadowOpacity: 0.18,
    shadowRadius: 0,
    shadowOffset: { width: 2, height: 3 },
    elevation: 3,
  },
  pillTiltA: { transform: [{ rotate: '-1.5deg' }] },
  pillTiltB: { transform: [{ rotate: '1.2deg' }] },
  pillIconWrap: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    color: OckiTheme.color.textOnPlayful,
    fontWeight: '900',
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: -0.1,
  },

  badge: {
    position: 'absolute',
    top: -7,
    right: -7,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: OckiTheme.color.outlineStrong,
    backgroundColor: '#FF9A3C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 12,
    lineHeight: 12,
    fontWeight: '900',
    color: OckiTheme.color.outlineStrong,
    marginTop: -1,
  },
});
