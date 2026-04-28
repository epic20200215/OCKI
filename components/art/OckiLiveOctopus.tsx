import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

type Props = {
  size?: number;
};

const OUTLINE = '#202444';
const BODY = '#5EA4EA';

export function OckiLiveOctopus({ size = 132 }: Props) {
  const bob = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(1)).current;
  const tentacleA = useRef(new Animated.Value(0)).current;
  const tentacleB = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: -4, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );

    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(1400),
        Animated.timing(blink, { toValue: 0.12, duration: 80, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 120, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.delay(1800),
      ])
    );

    const tentacleLoopA = Animated.loop(
      Animated.sequence([
        Animated.timing(tentacleA, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(tentacleA, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );

    const tentacleLoopB = Animated.loop(
      Animated.sequence([
        Animated.timing(tentacleB, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(tentacleB, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );

    bobLoop.start();
    blinkLoop.start();
    tentacleLoopA.start();
    tentacleLoopB.start();

    return () => {
      bobLoop.stop();
      blinkLoop.stop();
      tentacleLoopA.stop();
      tentacleLoopB.stop();
    };
  }, [blink, bob, tentacleA, tentacleB]);

  const headW = Math.round(size * 0.74);
  const headH = Math.round(size * 0.68);
  const tentacleW = Math.round(size * 0.12);
  const tentacleH = Math.round(size * 0.28);

  return (
    <View style={[styles.wrap, { width: size, height: size }]}> 
      <Animated.View style={[styles.bobWrap, { transform: [{ translateY: bob }] }]}> 
        <View style={[styles.head, { width: headW, height: headH, borderRadius: 28 }]}> 
          <View style={styles.eyesRow}> 
            {[0, 1].map((k) => (
              <Animated.View key={k} style={[styles.eyeDotWrap, { transform: [{ scaleY: blink }] }]}> 
                <View style={styles.eyeDot} />
              </Animated.View>
            ))}
          </View>
          <View style={styles.smile} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.sideTentacle, styles.sideTentacleLeft, { transform: [{ translateY: tentacleA.interpolate({ inputRange: [0, 1], outputRange: [0, 4] }) }, { rotate: '-8deg' }] }]} />
      <Animated.View style={[styles.sideTentacle, styles.sideTentacleRight, { transform: [{ translateY: tentacleB.interpolate({ inputRange: [0, 1], outputRange: [0, 4] }) }, { rotate: '8deg' }] }]} />

      <View style={styles.tentacleRow}> 
        <Animated.View style={[styles.tentacle, { width: tentacleW, height: tentacleH, transform: [{ translateY: tentacleA.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) }] }]} />
        <Animated.View style={[styles.tentacle, { width: tentacleW, height: tentacleH + 5, transform: [{ translateY: tentacleB.interpolate({ inputRange: [0, 1], outputRange: [0, 6] }) }] }]} />
        <Animated.View style={[styles.tentacle, { width: tentacleW, height: tentacleH + 5, transform: [{ translateY: tentacleA.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) }] }]} />
        <Animated.View style={[styles.tentacle, { width: tentacleW, height: tentacleH, transform: [{ translateY: tentacleB.interpolate({ inputRange: [0, 1], outputRange: [0, 6] }) }] }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  bobWrap: {
    position: 'absolute',
    top: 8,
    alignItems: 'center',
    zIndex: 2,
  },
  head: {
    backgroundColor: BODY,
    borderWidth: 4,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
  },
  eyesRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 2,
  },
  eyeDotWrap: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: OUTLINE,
  },
  smile: {
    marginTop: 12,
    width: 22,
    height: 10,
    borderBottomWidth: 4,
    borderColor: OUTLINE,
    borderRadius: 12,
  },
  tentacleRow: {
    width: '66%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    zIndex: 3,
  },
  tentacle: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 13,
    borderBottomRightRadius: 13,
    backgroundColor: BODY,
    borderWidth: 4,
    borderColor: OUTLINE,
  },
  sideTentacle: {
    position: 'absolute',
    width: 19,
    height: 46,
    borderRadius: 14,
    bottom: 10,
    backgroundColor: BODY,
    borderWidth: 4,
    borderColor: OUTLINE,
    zIndex: 1,
  },
  sideTentacleLeft: {
    left: 10,
  },
  sideTentacleRight: {
    right: 10,
  },
});
