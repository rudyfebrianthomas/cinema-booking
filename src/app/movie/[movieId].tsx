import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Linking, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton } from '../../components/action-button';
import { FilmCredits } from '../../components/film-credits';
import { MotionPressable } from '../../components/motion';
import { Page } from '../../components/page';
import type { Showtime } from '../../components/showtime-picker';
import { ShowtimeSelection } from '../../components/showtime-selection';
import { TrailerPlayer } from '../../components/trailer-player';
import { colors, displayFont } from '../../constants/theme';
import { movieTabs, type MovieTab } from '../../constants/movie-tabs';
import { cinemas } from '../../data/cinemas';
import { useFilmDetails } from '../../hooks/use-film-details';
import { getJikanId } from '../../lib/jikan';
import { getShowDates } from '../../lib/showtimes';

export default function MovieRoute() {
  const { movieId, tab } = useLocalSearchParams<{ movieId: string; tab?: string }>();
  const id = getJikanId(movieId);
  if (!id) return <FilmMessage message="Film not found." />;
  return <FilmScreen key={id} id={id} activeTab={tab === 'schedule' ? 'schedule' : 'synopsis'} />;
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

function FilmScreen({ id, activeTab }: { id: string; activeTab: MovieTab }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { film, error, cast, staff, trailer, retry } = useFilmDetails(id);
  const [dates] = useState(getShowDates);
  const [show, setShow] = useState<Showtime>({
    dateId: dates[0].id,
    cinema: cinemas[0],
    time: cinemas[0].times[0],
  });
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
    <Page
      booking
      backHref="/movies"
      contentKey={activeTab}
      footer={<FilmTabs activeTab={activeTab} onChange={(tab) => router.setParams({ tab })} />}
    >
      <Stack.Screen options={{ title: `${film.title} · RFT Cinemas` }} />
      <View style={[styles.top, width >= 680 && styles.topWide]}>
        {film.poster ? (
          <Image
            source={{ uri: film.poster }}
            style={[styles.poster, activeTab === 'schedule' && styles.schedulePoster]}
            resizeMode="cover"
            accessible={false}
          />
        ) : (
          <View style={[styles.poster, activeTab === 'schedule' && styles.schedulePoster]} />
        )}
        <View style={styles.heroCopy}>
          {activeTab === 'synopsis' && <Text style={styles.overline}>ANIME FILM</Text>}
          <Text accessibilityRole="header" style={styles.title}>
            {film.title}
          </Text>
          {info ? <Text style={styles.muted}>{info}</Text> : null}
          {activeTab === 'synopsis' && film.genre ? (
            <Text style={styles.muted}>{film.genre}</Text>
          ) : null}
          {activeTab === 'synopsis' && film.score ? (
            <View style={styles.score}>
              <Ionicons name="star" size={16} color={colors.accent} />
              <Text style={styles.scoreText}>{film.score.toFixed(2)} / 10</Text>
            </View>
          ) : null}
          {activeTab === 'synopsis' && (
            <ActionButton
              label="Choose date"
              icon="arrow-forward"
              onPress={() => router.setParams({ tab: 'schedule' })}
              style={styles.action}
            />
          )}
        </View>
      </View>
      {activeTab === 'synopsis' ? (
        <>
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
          <FilmCredits
            title="Production team"
            credits={staff.value}
            error={staff.error}
            detailLabel=""
          />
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
        </>
      ) : film.bookable ? (
        <ShowtimeSelection movieId={film.id} dates={dates} show={show} onChange={setShow} />
      ) : (
        <Text style={styles.muted}>No showtimes available for this film.</Text>
      )}
    </Page>
  );
}

function FilmTabs({ activeTab, onChange }: { activeTab: MovieTab; onChange: (tab: MovieTab) => void }) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel="Movie details" style={styles.tabs}>
      {movieTabs.map(({ id, label, icon }) => {
        const selected = activeTab === id;
        return (
          <MotionPressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            aria-selected={selected}
            onPress={() => onChange(id)}
            style={[styles.tab, selected && styles.tabSelected]}
          >
            <Ionicons name={icon} size={20} color={selected ? colors.accent : colors.muted} />
            <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>{label}</Text>
          </MotionPressable>
        );
      })}
    </View>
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
  schedulePoster: { width: 68 },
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
  tabs: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  tab: {
    flex: 1,
    maxWidth: 200,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 3,
    borderRadius: 9,
  },
  tabSelected: { backgroundColor: colors.raised },
  tabLabel: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  tabLabelSelected: { color: colors.text },
});
