import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { MotionPressable } from '../components/motion';
import { MovieResults } from '../components/movie-results';
import { Page } from '../components/page';
import { colors, displayFont } from '../constants/theme';

export default function MoviesScreen() {
  const [query, setQuery] = useState('');
  const { width } = useWindowDimensions();
  const compact = width < 680;
  const search = query.trim();

  return (
    <Page>
      <Stack.Screen options={{ title: 'Movies · RFT Cinemas' }} />
      <Text accessibilityRole="header" style={[styles.title, compact && styles.compactTitle]}>
        Find a film
      </Text>
      <View style={[styles.controls, compact && styles.compactControls]}>
        <View style={styles.searchField}>
          <Text style={styles.searchLabel}>Search films</Text>
          <View style={styles.search}>
            <Ionicons name="search-outline" size={20} color={colors.muted} />
            <TextInput
              accessibilityLabel="Search by title or genre"
              placeholder="Title or genre"
              placeholderTextColor={colors.muted}
              style={styles.input}
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={64}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <MotionPressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={() => setQuery('')}
                style={styles.clear}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </MotionPressable>
            )}
          </View>
        </View>
      </View>
      <MovieResults key={search} query={search} />
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: displayFont, fontSize: 49, color: colors.text, letterSpacing: -1.9 },
  compactTitle: { fontSize: 38, letterSpacing: -1.2 },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  compactControls: { flexDirection: 'column', flexWrap: 'nowrap', alignItems: 'stretch' },
  searchField: { flexGrow: 1, gap: 6 },
  searchLabel: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
    paddingHorizontal: 12,
    minHeight: 54,
  },
  input: { flex: 1, color: colors.text, fontSize: 16, minHeight: 51 },
  clear: { justifyContent: 'center', alignItems: 'center', height: 48, width: 48 },
});
