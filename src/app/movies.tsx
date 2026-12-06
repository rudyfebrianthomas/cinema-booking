import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MovieGrid } from '../components/movie-grid';
import { Page } from '../components/page';
import { colors, displayFont } from '../constants/theme';
import { movies, movieStatuses, type Movie } from '../data/movies';

export default function MoviesScreen() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Movie['status']>('now');
  const search = query.trim().toLowerCase();
  const results = movies.filter(
    (movie) => movie.status === status && `${movie.title} ${movie.genre}`.toLowerCase().includes(search),
  );

  return (
    <Page>
      <Stack.Screen options={{ title: 'Movies · Framehouse' }} />
      <View style={styles.intro}>
        <Text accessibilityRole="header" style={styles.title}>
          Find a film
        </Text>
        <Text style={styles.subtitle}>Browse the Framehouse lineup in Jakarta.</Text>
      </View>
      <View style={styles.controls}>
        <View style={styles.tabs}>
          {movieStatuses.map(({ id, label }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected: status === id }}
              onPress={() => setStatus(id)}
              style={[styles.tab, status === id && styles.tabActive]}
            >
              <Text style={[styles.tabText, status === id && styles.tabTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.search}>
          <Ionicons name="search-outline" size={19} color={colors.muted} />
          <TextInput
            accessibilityLabel="Search by title or genre"
            placeholder="Search title or genre"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              style={styles.clear}
            >
              <Ionicons name="close" size={20} color={colors.muted} />
            </Pressable>
          )}
        </View>
      </View>
      {results.length ? (
        <MovieGrid movies={results} />
      ) : (
        <Text accessibilityLiveRegion="polite" style={styles.empty}>
          No films match your search.
        </Text>
      )}
      <Text style={styles.demo}>Demo catalogue · Fictional movies and showtimes</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 9 },
  title: { fontFamily: displayFont, fontSize: 49, color: colors.text, letterSpacing: -1.9 },
  subtitle: { fontSize: 15, color: colors.muted },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 13,
  },
  tabs: {
    flexDirection: 'row',
    gap: 5,
    backgroundColor: colors.surface,
    padding: 4,
    borderRadius: 9,
    borderColor: colors.border,
    borderWidth: 1,
  },
  tab: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 6 },
  tabActive: { backgroundColor: colors.accent },
  tabText: { fontSize: 13, fontWeight: '700', color: colors.muted },
  tabTextActive: { color: colors.ink },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
    paddingHorizontal: 11,
    maxWidth: 330,
    width: '100%',
    minHeight: 47,
  },
  input: { flex: 1, color: colors.text, fontSize: 14, minHeight: 43 },
  clear: { justifyContent: 'center', alignItems: 'center', height: 43, width: 34 },
  empty: { color: colors.text, padding: 20, backgroundColor: colors.surface, borderRadius: 9 },
  demo: { color: colors.muted, fontSize: 12 },
});
