import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { ActionButton } from '../../components/action-button';
import { BookingMovie } from '../../components/booking-movie';
import { Page } from '../../components/page';
import type { Showtime } from '../../components/showtime-picker';
import { ShowtimeSelection } from '../../components/showtime-selection';
import { colors, displayFont } from '../../constants/theme';
import { cinemas } from '../../data/cinemas';
import { useBookingMovie } from '../../hooks/use-booking-movie';
import { getShowDates } from '../../lib/showtimes';

export default function ShowtimeRoute() {
  const { movieId } = useLocalSearchParams<{ movieId: string }>();
  const { movie, error, retry } = useBookingMovie(movieId);
  const backHref = movieId
    ? { pathname: '/movie/[movieId]' as const, params: { movieId } }
    : ('/movies' as const);

  if (!movie) {
    return (
      <Page booking backHref={backHref}>
        <Text accessibilityRole="header" style={styles.title}>
          {error ? 'Could not load this film' : movie === null ? 'Film unavailable' : 'Loading film…'}
        </Text>
        {error && <ActionButton label="Retry" onPress={retry} style={styles.button} />}
      </Page>
    );
  }

  return <ShowtimeScreen key={movie.id} movie={movie} backHref={backHref} />;
}

function ShowtimeScreen({
  movie,
  backHref,
}: {
  movie: NonNullable<ReturnType<typeof useBookingMovie>['movie']>;
  backHref: { pathname: '/movie/[movieId]'; params: { movieId: string } } | '/movies';
}) {
  const [dates] = useState(getShowDates);
  const [show, setShow] = useState<Showtime>({
    dateId: dates[0].id,
    cinema: cinemas[0],
    time: cinemas[0].times[0],
  });

  return (
    <Page booking backHref={backHref}>
      <Stack.Screen options={{ title: `Choose a showtime · RFT Cinemas` }} />
      <BookingMovie movie={movie} />
      <ShowtimeSelection movieId={movie.id} dates={dates} show={show} onChange={setShow} />
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontFamily: displayFont, fontSize: 32, letterSpacing: -0.6 },
  button: { alignSelf: 'flex-start' },
});
