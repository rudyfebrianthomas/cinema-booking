import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { colors, displayFont } from '../constants/theme';
import { useReducedMotion } from '../hooks/use-reduced-motion';

export function HomeLoading() {
  const reducedMotion = useReducedMotion();
  const [turn] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reducedMotion) {
      turn.setValue(0);
      return;
    }
    const animation = Animated.loop(Animated.timing(turn, {
      toValue: 1,
      duration: 2400,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web',
      isInteraction: false,
    }));
    animation.start();
    return () => animation.stop();
  }, [reducedMotion, turn]);

  const rotation = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={styles.card}>
      <View style={styles.artwork} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.frame}>
          <View style={styles.screen}>
            <Animated.View style={{ transform: [{ rotate: rotation }] }}>
              <Ionicons name="aperture-outline" size={64} color={colors.accent} />
            </Animated.View>
          </View>
          <View style={styles.frameFoot}>
            <View style={styles.frameDot} />
            <View style={styles.frameDot} />
            <View style={styles.frameDot} />
            <View style={styles.frameDot} />
          </View>
        </View>
      </View>
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <Text style={styles.eyebrow}>RFT CINEMAS</Text>
        <Text accessibilityRole="header" style={styles.title}>Getting the screen ready</Text>
        <Text style={styles.note}>Finding recent anime films…</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 450,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  artwork: { flex: 1, minHeight: 260, alignItems: 'center', justifyContent: 'center', padding: 24 },
  frame: {
    width: '100%',
    maxWidth: 230,
    padding: 9,
    gap: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.raised,
    transform: [{ rotate: '-5deg' }],
  },
  screen: {
    height: 145,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    backgroundColor: colors.accentSurface,
  },
  frameFoot: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 3 },
  frameDot: { width: 25, height: 5, borderRadius: 2, backgroundColor: colors.border },
  copy: { gap: 8, padding: 24, paddingTop: 4, paddingBottom: 26 },
  eyebrow: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  title: { color: colors.text, fontFamily: displayFont, fontSize: 30, lineHeight: 35, letterSpacing: -0.8 },
  note: { color: colors.muted, fontSize: 13, lineHeight: 20 },
});
