import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, Text, View } from 'react-native';
import { colors, displayFont } from '../constants/theme';
import type { Movie } from '../data/movies';
import { useReducedMotion } from '../hooks/use-reduced-motion';
import { movieMetadata } from '../lib/movie-metadata';
import { ActionButton } from './action-button';
import { MotionPressable, MotionReveal } from './motion';

type Props = {
  film: Movie;
  position: number;
  count: number;
  onChange: (position: number) => void;
  onBook: () => void;
};

export function FeaturedFilm({ film, position, count, onChange, onBook }: Props) {
  const previousFilm = useRef(film);

  useEffect(() => {
    previousFilm.current = film;
  }, [film]);

  return (
    <View style={styles.hero}>
      <View style={styles.frame}>
        {previousFilm.current.image && (
          <Image
            source={previousFilm.current.image}
            style={styles.art}
            resizeMode="cover"
            accessible={false}
          />
        )}
        <FeaturedArtwork key={`art-${film.id}`} film={film} />
        <LinearGradient
          colors={['#10111300', '#10111335', '#101113FA']}
          locations={[0, 0.38, 0.91]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <MotionReveal key={`copy-${film.id}`} style={styles.copy}>
          <Text style={styles.kicker}>Featured release</Text>
          <Text
            accessibilityRole="header"
            numberOfLines={3}
            style={styles.title}
          >
            {film.title}
          </Text>
          <Text style={styles.metadata}>{movieMetadata(film, true) || 'Anime film'}</Text>
          <ActionButton label="View movie" icon="arrow-forward" onPress={onBook} style={styles.action} />
        </MotionReveal>
      </View>
      {count > 1 && (
        <View style={styles.controls}>
          <MotionPressable
            accessibilityRole="button"
            accessibilityLabel="Previous featured film"
            onPress={() => onChange((position + count - 1) % count)}
            style={styles.control}
          >
            <Ionicons name="chevron-back" size={18} color={colors.text} />
          </MotionPressable>
          <Text accessibilityLiveRegion="polite" style={styles.count}>
            {position + 1} / {count}
          </Text>
          <MotionPressable
            accessibilityRole="button"
            accessibilityLabel="Next featured film"
            onPress={() => onChange((position + 1) % count)}
            style={styles.control}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.text} />
          </MotionPressable>
        </View>
      )}
    </View>
  );
}

function FeaturedArtwork({ film }: { film: Movie }) {
  const reducedMotion = useReducedMotion();
  const [loaded, setLoaded] = useState(!film.image);
  const [opacity] = useState(() => new Animated.Value(reducedMotion ? 1 : 0));

  useEffect(() => {
    if (reducedMotion) {
      opacity.setValue(1);
      return;
    }
    if (!loaded) return;
    const fade = Animated.timing(opacity, {
      toValue: 1,
      duration: 260,
      easing: Easing.bezier(0.23, 1, 0.32, 1),
      useNativeDriver: Platform.OS !== 'web',
      isInteraction: false,
    });
    fade.start();
    return () => fade.stop();
  }, [loaded, opacity, reducedMotion]);

  return (
    <Animated.View pointerEvents="none" style={[styles.artLayer, { opacity }]}>
      {film.image && (
        <Image source={film.image} style={styles.art} resizeMode="cover" accessible={false} onLoadEnd={() => setLoaded(true)} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 450,
    borderRadius: 16,
    overflow: 'hidden',
    borderColor: colors.border,
    borderWidth: 1,
    backgroundColor: colors.surface,
  },
  frame: { flex: 1, justifyContent: 'flex-end' },
  art: { position: 'absolute', width: '100%', height: '100%', top: 0, right: 0 },
  artLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.surface },
  copy: { gap: 10, padding: 18, paddingTop: 155, paddingBottom: 26 },
  kicker: { color: colors.text, fontSize: 12, fontWeight: '700' },
  title: {
    color: colors.text,
    fontFamily: displayFont,
    fontSize: 37,
    lineHeight: 42,
    letterSpacing: -1.2,
  },
  metadata: { color: colors.text, fontSize: 14, lineHeight: 20 },
  action: { alignSelf: 'flex-start', marginTop: 4 },
  controls: {
    position: 'absolute',
    right: 12,
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9,
    backgroundColor: '#101113EF',
  },
  control: { alignItems: 'center', justifyContent: 'center', minWidth: 48, minHeight: 48 },
  count: { color: colors.text, fontSize: 12, fontVariant: ['tabular-nums'] },
});
