import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton } from '../../components/action-button';
import { BookingSummary } from '../../components/booking-summary';
import { Page } from '../../components/page';
import { SeatMap } from '../../components/seat-map';
import { ShowtimePicker, type Showtime } from '../../components/showtime-picker';
import { colors, displayFont } from '../../constants/theme';
import { cinemas } from '../../data/cinemas';
import { movies, type Movie } from '../../data/movies';
import { useDemoBookings } from '../../hooks/use-demo-bookings';
import { formatPrice, getShowDates, getTakenSeats, sortSeats } from '../../lib/showtimes';

export default function BookingRoute() {
  const { movieId } = useLocalSearchParams<{ movieId: string }>();
  const movie = movies.find(({ id, status }) => id === movieId && status === 'now');
  return movie ? (
    <BookingScreen key={movie.id} movie={movie} />
  ) : (
    <Page>
      <Text accessibilityRole="header" style={styles.title}>
        No showtimes available
      </Text>
      <BackToMovies />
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
  const { getReserved, reserve } = useDemoBookings();
  const wide = width >= 850;
  const showId = `${movie.id}/${show.dateId}/${show.cinema.id}/${show.time}`;
  const taken = getTakenSeats(showId);
  const unavailable = new Set([...taken, ...getReserved(showId)]);
  const dateLabel = dates.find(({ id }) => id === show.dateId)?.label;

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
      <Page key="receipt">
        <Stack.Screen options={{ title: 'Booking confirmed · Framehouse' }} />
        <View style={styles.receipt}>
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
        </View>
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
    <Page footer={wide ? undefined : summary}>
      <Stack.Screen options={{ title: `Book ${movie.title} · Framehouse` }} />
      <View style={styles.intro}>
        <BackToMovies />
        <View style={styles.movie}>
          <Image source={movie.image} style={styles.poster} resizeMode="cover" accessible={false} />
          <View style={styles.movieCopy}>
            <Text accessibilityRole="header" style={styles.title}>
              {movie.title}
            </Text>
            <Text style={styles.muted}>
              {movie.genre} · {movie.duration} min · {movie.rating}
            </Text>
            <Text style={styles.demo}>Demo showtimes · Jakarta</Text>
          </View>
        </View>
      </View>
      <View style={[styles.booking, wide && styles.bookingWide]}>
        <View style={styles.main}>
          <ShowtimePicker dates={dates} value={show} onChange={changeShow} />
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
  receiptButton: { marginTop: 7 },
});
