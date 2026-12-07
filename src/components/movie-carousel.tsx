import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { colors } from '../constants/theme';
import type { Movie } from '../data/movies';
import { useReducedMotion } from '../hooks/use-reduced-motion';
import { MotionPressable } from './motion';
import { MovieCard } from './movie-grid';

const cardWidth = 168;
const gap = 12;

export function MovieCarousel({ movies }: { movies: readonly Movie[] }) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const reducedMotion = useReducedMotion();
  const [offset, setOffset] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const maxOffset = Math.max(0, contentWidth - viewportWidth);

  function move(direction: -1 | 1) {
    const next = Math.max(0, Math.min(maxOffset, offset + direction * (cardWidth + gap)));
    scroll.current?.scrollTo({ x: next, animated: !reducedMotion });
    setOffset(next);
  }

  return (
    <View style={styles.carousel}>
      <ScrollView
        ref={scroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        onLayout={(event) => setViewportWidth(event.nativeEvent.layout.width)}
        onContentSizeChange={(width) => setContentWidth(width)}
        onScroll={(event) => setOffset(event.nativeEvent.contentOffset.x)}
        scrollEventThrottle={32}
      >
        {movies.map((movie) => (
          <View key={movie.id} style={styles.card}>
            <MovieCard movie={movie} />
          </View>
        ))}
      </ScrollView>
      {maxOffset > 0 && (
        <View style={styles.controls}>
          <MotionPressable
            accessibilityRole="button"
            accessibilityLabel="Previous movies"
            accessibilityState={{ disabled: offset <= 1 }}
            disabled={offset <= 1}
            onPress={() => move(-1)}
            style={[styles.control, offset <= 1 && styles.disabled]}
          >
            <Ionicons name="chevron-back" size={18} color={colors.text} />
          </MotionPressable>
          <MotionPressable
            accessibilityRole="button"
            accessibilityLabel="Next movies"
            accessibilityState={{ disabled: offset >= maxOffset - 1 }}
            disabled={offset >= maxOffset - 1}
            onPress={() => move(1)}
            style={[styles.control, offset >= maxOffset - 1 && styles.disabled]}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.text} />
          </MotionPressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  carousel: { gap: 8 },
  list: { gap },
  card: { width: cardWidth },
  controls: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  control: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  disabled: { opacity: 0.4 },
});
