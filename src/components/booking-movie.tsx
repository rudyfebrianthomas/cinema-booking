import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, displayFont } from '../constants/theme';
import type { Movie } from '../data/movies';
import { movieMetadata } from '../lib/movie-metadata';

export function BookingMovie({ movie }: { movie: Movie }) {
  const metadata = movieMetadata(movie, true);
  return (
    <View style={styles.movie}>
      {movie.image && (
        <Image source={movie.image} style={styles.poster} resizeMode="cover" accessible={false} />
      )}
      <View style={styles.copy}>
        <Text accessibilityRole="header" style={styles.title}>
          {movie.title}
        </Text>
        {metadata ? <Text style={styles.muted}>{metadata}</Text> : null}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  movie: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  poster: { width: 70, height: 95, borderRadius: 9, backgroundColor: colors.surface },
  copy: { flex: 1, gap: 6 },
  title: { color: colors.text, fontSize: 28, fontFamily: displayFont, letterSpacing: -0.6 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
});
