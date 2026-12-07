import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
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
  const offset = useRef(0);
  const target = useRef<number | null>(null);
  const edge = useRef({ start: true, end: true });
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const maxOffset = Math.max(0, contentWidth - viewportWidth);

  const updateEdges = useCallback((position: number, maximum: number) => {
    const start = position <= 1;
    const end = position >= maximum - 1;
    if (edge.current.start !== start) {
      edge.current.start = start;
      setAtStart(start);
    }
    if (edge.current.end !== end) {
      edge.current.end = end;
      setAtEnd(end);
    }
  }, []);

  useEffect(() => {
    offset.current = Math.min(offset.current, maxOffset);
    target.current = null;
    updateEdges(offset.current, maxOffset);
  }, [maxOffset, updateEdges]);

  function move(direction: -1 | 1) {
    const next = Math.max(0, Math.min(maxOffset, (target.current ?? offset.current) + direction * (cardWidth + gap)));
    target.current = next;
    scroll.current?.scrollTo({ x: next, animated: !reducedMotion });
    updateEdges(next, maxOffset);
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
        onScroll={(event) => {
          offset.current = event.nativeEvent.contentOffset.x;
          if (target.current !== null && Math.abs(offset.current - target.current) <= 1) target.current = null;
          if (target.current === null) updateEdges(offset.current, maxOffset);
        }}
        onScrollBeginDrag={() => { target.current = null; }}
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
            accessibilityState={{ disabled: atStart }}
            disabled={atStart}
            onPress={() => move(-1)}
            style={[styles.control, atStart && styles.disabled]}
          >
            <Ionicons name="chevron-back" size={18} color={colors.text} />
          </MotionPressable>
          <MotionPressable
            accessibilityRole="button"
            accessibilityLabel="Next movies"
            accessibilityState={{ disabled: atEnd }}
            disabled={atEnd}
            onPress={() => move(1)}
            style={[styles.control, atEnd && styles.disabled]}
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
