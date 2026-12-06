import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton } from '../../components/action-button';
import { BookingSummary } from '../../components/booking-summary';
import { MotionPressable, MotionReveal } from '../../components/motion';
import { Page } from '../../components/page';
import { SeatMap } from '../../components/seat-map';
import { ShowtimePicker, type Showtime } from '../../components/showtime-picker';
import { colors, displayFont } from '../../constants/theme';
import { cinemas } from '../../data/cinemas';
import type { Movie } from '../../data/movies';
import { useDemoBookings } from '../../hooks/use-demo-bookings';
import { getJikanId, getJikanMovie } from '../../lib/jikan';
import { movieMetadata } from '../../lib/movie-metadata';
import { formatPrice, getShowDates, getTakenSeats, sortSeats } from '../../lib/showtimes';

export default function BookingRoute() {
  const { movieId } = useLocalSearchParams<{ movieId: string }>();
  const jikanId = getJikanId(movieId);
  if (jikanId) return <AnimeBooking key={jikanId} animeId={jikanId} />;
  return <BookingMessage title="No showtimes available" />;
}

function AnimeBooking({ animeId }: { animeId: string }) {
  const [movie, setMovie] = useState<Movie | null>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getJikanMovie(animeId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setMovie(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [animeId, attempt]);

  if (movie) return <BookingScreen movie={movie} />;
  if (!error)
    return <BookingMessage title={movie === null ? 'No showtimes available' : 'Loading film…'} />;
  return (
    <BookingMessage
      title="Could not load this film"
      retry={() => {
        setError(false);
        setAttempt(attempt + 1);
      }}
    />
  );
}

function BookingMessage({ title, retry }: { title: string; retry?: () => void }) {
  return (
    <Page booking>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {retry && <ActionButton label="Retry" onPress={retry} style={styles.receiptButton} />}
    </Page>
  );
}

function BookingScreen({ movie }: { movie: Movie }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [dates] = useState(getShowDates);
  const [show, setShow] = useState<Showtime>({
    dateId: dates[0].id,
    cinema: cinemas[0],
    time: cinemas[0].times[0],
  });
  const [selected, setSelected] = useState<string[]>([]);
  const [receipt, setReceipt] = useState<string[] | null>(null);
  const [error, setError] = useState('');
  const [showtimesOpen, setShowtimesOpen] = useState(false);
  const { getReserved, reserve } = useDemoBookings();
  const wide = width >= 850;
  const showId = `${movie.id}/${show.dateId}/${show.cinema.id}/${show.time}`;
  const taken = getTakenSeats(showId);
  const unavailable = new Set([...taken, ...getReserved(showId)]);
  const dateLabel = dates.find(({ id }) => id === show.dateId)?.label;
  const metadata = movieMetadata(movie, true);

  function changeShow(next: Showtime) {
    if (next.dateId === show.dateId && next.cinema.id === show.cinema.id && next.time === show.time)
      return;
    setShow(next);
    setSelected([]);
    setError('');
  }

  function toggleSeat(seat: string) {
    if (unavailable.has(seat)) return;
    setSelected((current) =>
      current.includes(seat) ? current.filter((value) => value !== seat) : sortSeats([...current, seat]),
    );
    setError('');
  }

  function confirmBooking() {
    if (!reserve(showId, selected, taken)) {
      setSelected(selected.filter((seat) => !getReserved(showId).includes(seat)));
      setError('A selected seat is already taken. Check the seat map and try again.');
      return;
    }
    setReceipt(selected);
  }

  if (receipt) {
    return (
      <Page booking key="receipt">
        <Stack.Screen options={{ title: 'Booking confirmed · Framehouse' }} />
        <MotionReveal style={styles.receipt}>
          <Ionicons name="checkmark-circle-outline" size={46} color={colors.accent} />
          <Text accessibilityRole="header" style={styles.title}>
            Demo booking confirmed
          </Text>
          <Text style={styles.receiptMovie}>{movie.title}</Text>
          <Text style={styles.muted}>
            {show.cinema.name} · {dateLabel} · {show.time} WIB
          </Text>
          <Text style={styles.seatReceipt}>Seats {receipt.join(', ')}</Text>
          <Text style={styles.muted}>
            {formatPrice(receipt.length * show.cinema.price)} · No payment collected
          </Text>
          <ActionButton
            label="Back to movies"
            onPress={() => router.dismissTo('/movies')}
            style={styles.receiptButton}
          />
        </MotionReveal>
      </Page>
    );
  }

  const summary = (
    <BookingSummary
      compact={!wide}
      seats={selected}
      price={show.cinema.price}
      error={error}
      onConfirm={confirmBooking}
    />
  );

  return (
    <Page booking footer={wide ? undefined : summary}>
      <Stack.Screen options={{ title: `Book ${movie.title} · Framehouse` }} />
      <View style={styles.intro}>
        {wide && <BackToMovies />}
        <View style={styles.movie}>
          {movie.image && (
            <Image source={movie.image} style={styles.poster} resizeMode="cover" accessible={false} />
          )}
          <View style={styles.movieCopy}>
            <Text accessibilityRole="header" style={styles.title}>
              {movie.title}
            </Text>
            {metadata ? <Text style={styles.muted}>{metadata}</Text> : null}
            <Text style={styles.demo}>Demo showtimes · Jakarta</Text>
          </View>
        </View>
      </View>
      <View style={[styles.booking, wide && styles.bookingWide]}>
        <View style={styles.main}>
          {wide ? (
            <ShowtimePicker dates={dates} value={show} onChange={changeShow} />
          ) : (
            <View style={styles.showPanel}>
              <MotionPressable
                accessibilityRole="button"
                accessibilityLabel={`${showtimesOpen ? 'Hide' : 'Change'} showtime, ${show.cinema.name}, ${dateLabel}, ${show.time} WIB`}
                accessibilityState={{ expanded: showtimesOpen }}
                aria-expanded={showtimesOpen}
                onPress={() => setShowtimesOpen(!showtimesOpen)}
                style={styles.showTrigger}
              >
                <View style={styles.showCopy}>
                  <Text style={styles.showVenue}>{show.cinema.name}</Text>
                  <Text style={styles.muted}>
                    {dateLabel} · {show.time} WIB · {formatPrice(show.cinema.price)} / seat
                  </Text>
                </View>
                <Ionicons
                  name={showtimesOpen ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.text}
                />
              </MotionPressable>
              {showtimesOpen && (
                <MotionReveal style={styles.showOptions}>
                  <ShowtimePicker dates={dates} value={show} onChange={changeShow} />
                  <ActionButton
                    label="Done"
                    onPress={() => setShowtimesOpen(false)}
                    style={styles.receiptButton}
                  />
                </MotionReveal>
              )}
            </View>
          )}
          <SeatMap selected={selected} taken={unavailable} onToggle={toggleSeat} />
        </View>
        {wide && <View style={styles.sidebar}>{summary}</View>}
      </View>
    </Page>
  );
}

function BackToMovies() {
  return (
    <Link href="/movies" dismissTo asChild>
      <Pressable style={styles.back}>
        <Ionicons name="arrow-back" size={16} color={colors.accent} />
        <Text style={styles.backText}>Movies</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 9 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 44 },
  backText: { fontSize: 13, fontWeight: '700', color: colors.accent },
  movie: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  poster: { width: 66, height: 84, borderRadius: 8, backgroundColor: colors.surface },
  movieCopy: { flex: 1, gap: 6 },
  title: { color: colors.text, fontSize: 35, fontFamily: displayFont, letterSpacing: -0.9 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  demo: { color: colors.accent, fontSize: 11, fontWeight: '600' },
  booking: { gap: 20 },
  bookingWide: { flexDirection: 'row', alignItems: 'flex-start' },
  main: { flex: 1, gap: 20 },
  showPanel: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  showTrigger: {
    minHeight: 64,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  showCopy: { flex: 1, gap: 4 },
  showVenue: { color: colors.text, fontSize: 15, fontWeight: '700' },
  showOptions: { padding: 14, paddingTop: 2, gap: 14 },
  sidebar: { width: 310 },
  receipt: {
    gap: 12,
    maxWidth: 490,
    width: '100%',
    alignSelf: 'center',
    alignItems: 'flex-start',
    padding: 22,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
  },
  receiptMovie: { color: colors.text, fontSize: 16, fontWeight: '700' },
  seatReceipt: { color: colors.accent, fontSize: 16, fontWeight: '800' },
  receiptButton: { marginTop: 7, alignSelf: 'flex-start' },
});
