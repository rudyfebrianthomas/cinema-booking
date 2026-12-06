import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, layout } from '../constants/theme';
import type { Movie } from '../data/movies';
import { movieMetadata } from '../lib/movie-metadata';
import { MotionPressable } from './motion';

const gap = 16;

export function MovieGrid({ movies }: { movies: readonly Movie[] }) {
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 4 : width >= 660 ? 3 : 2;
  const cardWidth = Math.floor(
    (Math.min(width, layout.maxWidth) -
      (width < 680 ? 32 : layout.gutter * 2) -
      gap * (columns - 1) -
      3) /
      columns,
  );

  return (
    <View style={styles.grid}>
      {movies.map((movie) => (
        <View key={movie.id} style={{ width: cardWidth }}>
          {movie.status === 'now' ? (
            <Link href={{ pathname: '/booking/[movieId]', params: { movieId: movie.id } }} asChild>
              <MotionPressable
                accessibilityLabel={`Book tickets for ${movie.title}`}
                style={styles.card}
              >
                <MovieDetails movie={movie} />
              </MotionPressable>
            </Link>
          ) : (
            <View style={styles.card}>
              <MovieDetails movie={movie} />
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

function MovieDetails({ movie }: { movie: Movie }) {
  const metadata = movieMetadata(movie);
  return (
    <>
      <View style={styles.poster}>
        {movie.image && (
          <Image source={movie.image} style={styles.artwork} resizeMode="cover" accessible={false} />
        )}
        {movie.rating ? <Text style={styles.rating}>{movie.rating}</Text> : null}
      </View>
      <View style={styles.details}>
        <View style={styles.copy}>
          <Text style={styles.title} numberOfLines={2}>
            {movie.title}
          </Text>
          {metadata ? <Text style={styles.meta}>{metadata}</Text> : null}
        </View>
        {movie.status === 'now' && <Ionicons name="ticket-outline" size={17} color={colors.muted} />}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    borderRadius: 12,
  },
  poster: { aspectRatio: 0.84, backgroundColor: colors.raised },
  artwork: { width: '100%', height: '100%' },
  rating: {
    position: 'absolute',
    top: 11,
    left: 11,
    color: colors.text,
    backgroundColor: '#121216D9',
    borderWidth: 1,
    borderColor: '#FFFFFF49',
    fontWeight: '700',
    fontSize: 11,
    borderRadius: 5,
    paddingVertical: 4,
    paddingHorizontal: 7,
    overflow: 'hidden',
  },
  details: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 7, padding: 12 },
  copy: { flex: 1, gap: 4 },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 11, lineHeight: 15 },
});
