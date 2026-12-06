import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { movies as demoMovies, type Movie } from '../data/movies';
import { useJikanMovies } from '../hooks/use-jikan-movies';
import { catalogueSource } from '../lib/jikan';
import { ActionButton } from './action-button';
import { MovieGrid } from './movie-grid';

export function MovieResults({ status, query }: { status: Movie['status']; query: string }) {
  const { movies, hasNextPage, state, loadMore, retry } = useJikanMovies(status, query);
  const usingDemo = state === 'error' && movies.length === 0;
  const results = usingDemo
    ? demoMovies.filter(
        (movie) =>
          movie.status === status &&
          `${movie.title} ${movie.genre ?? ''}`.toLowerCase().includes(query.toLowerCase()),
      )
    : movies;

  return (
    <View style={styles.results}>
      {state === 'error' && (
        <View style={styles.message}>
          <Text accessibilityRole="alert" style={styles.text}>
            {usingDemo
              ? 'The anime catalogue is unavailable. Showing local demo films.'
              : 'Could not load more films.'}
          </Text>
          <ActionButton label="Retry" onPress={retry} style={styles.button} />
        </View>
      )}
      {results.length > 0 && <MovieGrid movies={results} />}
      {state === 'ready' && results.length === 0 && (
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
      {state === 'ready' && hasNextPage && (
        <ActionButton label="Load more films" onPress={loadMore} style={styles.button} />
      )}
      <Text style={styles.note}>
        {usingDemo ? 'Local demo catalogue' : `Movie data from ${catalogueSource}`} · Demo bookings
      </Text>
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
