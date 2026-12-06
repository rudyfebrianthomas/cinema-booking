import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, Stack, useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton } from '../components/action-button';
import { MovieGrid } from '../components/movie-grid';
import { Page } from '../components/page';
import { colors, displayFont } from '../constants/theme';
import { featuredMovie, movies } from '../data/movies';

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 720;

  return (
    <Page>
      <Stack.Screen options={{ title: 'Framehouse Cinema' }} />
      <View style={[styles.hero, wide && styles.heroWide]}>
        <Image
          source={featuredMovie.image}
          style={styles.heroImage}
          resizeMode="cover"
          accessible={false}
        />
        <LinearGradient
          colors={['#14100CEB', '#14100C85', '#14100C0C']}
          locations={[0, 0.56, 1]}
          start={wide ? { x: 0, y: 0.5 } : { x: 0, y: 1 }}
          end={wide ? { x: 1, y: 0.5 } : { x: 0, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroContent}>
          <View style={styles.kicker}>
            <View style={styles.dot} />
            <Text style={styles.kickerText}>Featured film</Text>
          </View>
          <Text accessibilityRole="header" style={[styles.heroTitle, wide && styles.heroTitleWide]}>
            {featuredMovie.title}
          </Text>
          <Text style={styles.heroMeta}>
            {featuredMovie.genre} · {featuredMovie.duration} min · {featuredMovie.rating}
          </Text>
          <Text style={styles.synopsis}>{featuredMovie.description}</Text>
          <ActionButton
            label="Book tickets"
            icon="arrow-forward"
            style={styles.heroButton}
            onPress={() =>
              router.push({ pathname: '/booking/[movieId]', params: { movieId: featuredMovie.id } })
            }
          />
        </View>
      </View>
      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <Text accessibilityRole="header" style={styles.heading}>
            Now showing
          </Text>
          <Link href="/movies" asChild>
            <Pressable style={styles.more}>
              <Text style={styles.moreText}>All movies</Text>
              <Ionicons name="arrow-forward" size={15} color={colors.accent} />
            </Pressable>
          </Link>
        </View>
        <MovieGrid movies={movies.filter((movie) => movie.status === 'now')} />
      </View>
      <Text style={styles.demo}>Demo catalogue · Fictional movies and showtimes</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 15,
    overflow: 'hidden',
    minHeight: 390,
    justifyContent: 'flex-end',
    backgroundColor: '#382315',
    padding: 23,
  },
  heroWide: { minHeight: 420, justifyContent: 'center', paddingHorizontal: 55, paddingVertical: 42 },
  heroImage: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  heroContent: { gap: 12, maxWidth: 600 },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accent },
  kickerText: {
    color: colors.accent,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    fontWeight: '800',
  },
  heroTitle: {
    fontFamily: displayFont,
    fontSize: 49,
    lineHeight: 50,
    color: colors.text,
    letterSpacing: -2,
  },
  heroTitleWide: { fontSize: 80, lineHeight: 82, letterSpacing: -4 },
  heroMeta: { color: '#FFF3E3', fontSize: 13, fontWeight: '600' },
  synopsis: { color: '#F4E6D5', fontSize: 15, maxWidth: 398, lineHeight: 23 },
  heroButton: { alignSelf: 'flex-start', marginTop: 8 },
  section: { gap: 13 },
  sectionHeading: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: { fontFamily: displayFont, fontSize: 33, letterSpacing: -0.8, color: colors.text },
  more: { flexDirection: 'row', gap: 6, minHeight: 44, alignItems: 'center' },
  moreText: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  demo: { fontSize: 12, color: colors.muted },
});
