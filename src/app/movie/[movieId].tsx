import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Image, Linking, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton } from '../../components/action-button';
import { FilmCredits } from '../../components/film-credits';
import { MotionPressable } from '../../components/motion';
import { Page } from '../../components/page';
import { TrailerPlayer } from '../../components/trailer-player';
import { colors, displayFont } from '../../constants/theme';
import { useFilmDetails } from '../../hooks/use-film-details';
import { getJikanId } from '../../lib/jikan';

export default function MovieRoute() {
  const { movieId } = useLocalSearchParams<{ movieId: string }>();
  const id = getJikanId(movieId);
  if (!id) return <FilmMessage message="Film not found." />;
  return <FilmScreen key={id} id={id} />;
}

function FilmMessage({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <Page booking backHref="/movies">
      <Text accessibilityRole="header" style={styles.title}>
        {message}
      </Text>
      {retry && <ActionButton label="Retry" onPress={retry} style={styles.action} />}
    </Page>
  );
}

function FilmScreen({ id }: { id: string }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { film, error, cast, staff, trailer, retry } = useFilmDetails(id);
  if (error) return <FilmMessage message="Could not load this film." retry={retry} />;
  if (film === undefined) return <FilmMessage message="Loading film…" />;
  if (!film) return <FilmMessage message="Film not found." />;

  const videoId = film.trailerId ?? trailer.value;
  const info = [film.release, film.duration, film.rating].filter(Boolean).join(' · ');

  function openTrailer() {
    if (!videoId) return;
    Linking.openURL(`https://www.youtube.com/watch?v=${videoId}`).catch(() =>
      Alert.alert('Unable to open YouTube', 'Please try again.'),
    );
  }

  return (
    <Page booking backHref="/movies">
      <Stack.Screen options={{ title: `${film.title} · RFT Cinemas` }} />
      <View style={[styles.top, width >= 680 && styles.topWide]}>
        {film.poster ? (
          <Image
            source={{ uri: film.poster }}
            style={styles.poster}
            resizeMode="cover"
            accessible={false}
          />
        ) : (
          <View style={styles.poster} />
        )}
        <View style={styles.heroCopy}>
          <Text style={styles.overline}>ANIME FILM</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {film.title}
          </Text>
          {info ? <Text style={styles.muted}>{info}</Text> : null}
          {film.genre ? <Text style={styles.muted}>{film.genre}</Text> : null}
          {film.score ? (
            <View style={styles.score}>
              <Ionicons name="star" size={16} color={colors.accent} />
              <Text style={styles.scoreText}>{film.score.toFixed(2)} / 10</Text>
            </View>
          ) : null}
          <ActionButton
            label="Choose date"
            icon="arrow-forward"
            onPress={() =>
              router.push({ pathname: '/showtimes/[movieId]', params: { movieId: film.id } })
            }
            style={styles.action}
          />
        </View>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          Synopsis
        </Text>
        <Text style={styles.body}>{film.synopsis || 'Synopsis unavailable.'}</Text>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          Trailer
        </Text>
        {videoId ? (
          <>
            <TrailerPlayer videoId={videoId} />
            <MotionPressable accessibilityRole="button" onPress={openTrailer} style={styles.link}>
              <Text style={styles.linkText}>Watch on YouTube</Text>
              <Ionicons name="open-outline" size={16} color={colors.accent} />
            </MotionPressable>
          </>
        ) : (
          <Text style={styles.muted}>
            {trailer.error
              ? 'Could not load the trailer.'
              : Object.hasOwn(trailer, 'value')
                ? 'Trailer unavailable.'
                : 'Loading trailer…'}
          </Text>
        )}
      </View>
      <FilmCredits title="Cast" credits={cast.value} error={cast.error} detailLabel="Voice: " />
      <FilmCredits title="Production team" credits={staff.value} error={staff.error} detailLabel="" />
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>
          Film information
        </Text>
        {film.studios.length > 0 && <Info label="Studio" value={film.studios.join(', ')} />}
        {film.producers.length > 0 && <Info label="Production" value={film.producers.join(', ')} />}
        {film.source && <Info label="Source" value={film.source} />}
        {!film.studios.length && !film.producers.length && !film.source && (
          <Text style={styles.muted}>Film information unavailable.</Text>
        )}
      </View>
    </Page>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  topWide: { gap: 32 },
  poster: { width: 125, aspectRatio: 0.68, borderRadius: 10, backgroundColor: colors.surface },
  heroCopy: { flex: 1, gap: 9, alignItems: 'flex-start' },
  overline: { color: colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: colors.text, fontFamily: displayFont, fontSize: 32, lineHeight: 37 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  score: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  scoreText: { color: colors.text, fontSize: 14, fontWeight: '700' },
  action: { alignSelf: 'flex-start', marginTop: 4 },
  section: { gap: 12 },
  heading: { color: colors.text, fontFamily: displayFont, fontSize: 28 },
  body: { color: colors.text, fontSize: 15, lineHeight: 24 },
  link: { minHeight: 44, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  info: { gap: 4, paddingBottom: 12, borderBottomWidth: 1, borderColor: colors.border },
  infoValue: { color: colors.text, fontSize: 14, lineHeight: 21 },
});
