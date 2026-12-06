import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton } from '../components/action-button';
import { FeaturedFilm } from '../components/featured-film';
import { MotionPressable } from '../components/motion';
import { MovieGrid } from '../components/movie-grid';
import { Page } from '../components/page';
import { colors, displayFont } from '../constants/theme';
import { useJikanMovies } from '../hooks/use-jikan-movies';
import { catalogueSource } from '../lib/jikan';

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 680;
  const { movies, state, retry } = useJikanMovies('now', '');
  const [index, setIndex] = useState(0);
  const featured = movies.filter((movie) => movie.image).slice(0, 4);
  const film = featured[index] ?? featured[0] ?? movies[0];

  return (
    <Page>
      <Stack.Screen options={{ title: 'Framehouse Cinema' }} />
      {film ? (
        <FeaturedFilm
          film={film}
          position={index}
          count={featured.length}
          wide={wide}
          onChange={setIndex}
          onBook={() => router.push({ pathname: '/booking/[movieId]', params: { movieId: film.id } })}
        />
      ) : (
        <View style={[styles.status, wide && styles.statusWide]}>
          <Text accessibilityRole="header" style={styles.heading}>
            Discover films
          </Text>
          <Text accessibilityLiveRegion="polite" style={styles.note}>
            {state === 'loading'
              ? 'Loading recent releases…'
              : state === 'error'
                ? 'Could not load films. Check your connection and try again.'
                : 'No recent releases are available.'}
          </Text>
          {state === 'loading' && <ActivityIndicator color={colors.accent} style={styles.left} />}
          {state !== 'loading' && <ActionButton label="Retry" onPress={retry} style={styles.left} />}
        </View>
      )}
      {movies.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text accessibilityRole="header" style={styles.heading}>
              Recent releases
            </Text>
            <MotionPressable
              accessibilityRole="button"
              onPress={() => router.navigate('/movies')}
              style={styles.browse}
            >
              <Text style={styles.browseText}>All movies</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.muted} />
            </MotionPressable>
          </View>
          <MovieGrid
            movies={movies.filter((movie) => movie.id !== (featured[0] ?? film)?.id).slice(0, 4)}
          />
          <Text style={styles.note}>Movie data from {catalogueSource}</Text>
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  heading: {
    flexShrink: 1,
    fontFamily: displayFont,
    fontSize: 30,
    color: colors.text,
    letterSpacing: -0.8,
  },
  browse: { minHeight: 48, paddingLeft: 8, flexDirection: 'row', alignItems: 'center', gap: 5 },
  browseText: { color: colors.muted, fontWeight: '700', fontSize: 13 },
  status: {
    justifyContent: 'center',
    gap: 12,
    minHeight: 450,
    padding: 24,
    backgroundColor: colors.surface,
    borderRadius: 16,
  },
  statusWide: { minHeight: 404 },
  note: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  left: { alignSelf: 'flex-start' },
});
