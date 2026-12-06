import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { useJikanMovies } from '../hooks/use-jikan-movies';
import { catalogueSource } from '../lib/jikan';
import { ActionButton } from './action-button';
import { MovieGrid } from './movie-grid';

export function MovieResults({ query }: { query: string }) {
  const { movies, state, retry } = useJikanMovies(query);

  return (
    <View style={styles.results}>
      {state === 'error' && (
        <View style={styles.message}>
          <Text accessibilityRole="alert" style={styles.text}>
            Could not load films. Check your connection and try again.
          </Text>
          <ActionButton label="Retry" onPress={retry} style={styles.button} />
        </View>
      )}
      {movies.length > 0 && <MovieGrid movies={movies} />}
      {state === 'ready' && movies.length === 0 && (
        <View style={styles.message}>
          <Text accessibilityLiveRegion="polite" style={styles.text}>
            No films match your search.
          </Text>
        </View>
      )}
      {state === 'loading' && (
        <View style={[styles.message, styles.loading]}>
          <ActivityIndicator color={colors.accent} />
          <Text accessibilityLiveRegion="polite" style={styles.text}>
            Loading films…
          </Text>
        </View>
      )}
      <Text style={styles.note}>Movie data from {catalogueSource}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  results: { gap: 20 },
  message: { gap: 12, padding: 16, borderRadius: 9, backgroundColor: colors.surface },
  loading: { flexDirection: 'row', alignItems: 'center' },
  text: { color: colors.text, fontSize: 14 },
  button: { alignSelf: 'flex-start' },
  note: { color: colors.muted, fontSize: 12 },
});
