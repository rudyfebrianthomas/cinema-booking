import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ActionButton } from '../../components/action-button';
import { BookingMovie } from '../../components/booking-movie';
import { BookingSummary } from '../../components/booking-summary';
import { MotionReveal } from '../../components/motion';
import { Page } from '../../components/page';
import { SeatMap } from '../../components/seat-map';
import { colors, displayFont } from '../../constants/theme';
import { cinemas } from '../../data/cinemas';
import type { Movie } from '../../data/movies';
import { useBookingMovie } from '../../hooks/use-booking-movie';
import { useDemoBookings } from '../../hooks/use-demo-bookings';
import { formatPrice, getShowDates, getTakenSeats, sortSeats } from '../../lib/showtimes';

export default function BookingRoute() {
  const { movieId, dateId, cinemaId, time } = useLocalSearchParams<{
    movieId: string;
    dateId?: string;
    cinemaId?: string;
    time?: string;
  }>();
  const { movie, error, retry } = useBookingMovie(movieId);
  const date = getShowDates().find((item) => item.id === dateId);
  const cinema = cinemas.find((item) => item.id === cinemaId);
  const validShow =
    date && cinema && typeof time === 'string' && (cinema.times as readonly string[]).includes(time);
  const backHref = movieId
    ? { pathname: '/movie/[movieId]' as const, params: { movieId, tab: 'schedule' } }
    : ('/movies' as const);

  if (!movie || !validShow) {
    return (
      <Page booking backHref={backHref}>
        <Text accessibilityRole="header" style={styles.title}>
          {error
            ? 'Could not load this film'
            : movie === null
              ? 'Film unavailable'
              : !movie
                ? 'Loading film…'
                : 'Choose a showtime'}
        </Text>
        {error && <ActionButton label="Retry" onPress={retry} style={styles.button} />}
        {movie && !validShow && <ShowtimeLink movieId={movie.id} />}
      </Page>
    );
  }

  const showId = `${movie.id}/${date.id}/${cinema.id}/${time}`;
  return (
    <SeatBooking
      key={showId}
      movie={movie}
      showId={showId}
      dateId={date.id}
      dateLabel={date.label}
      cinema={cinema}
      time={time}
      backHref={backHref}
    />
  );
}

function ShowtimeLink({ movieId }: { movieId: string }) {
  const router = useRouter();
  return (
    <ActionButton
      label="Choose a showtime"
      onPress={() =>
        router.replace({ pathname: '/movie/[movieId]', params: { movieId, tab: 'schedule' } })
      }
      style={styles.button}
    />
  );
}

function SeatBooking({
  movie,
  showId,
  dateId,
  dateLabel,
  cinema,
  time,
  backHref,
}: {
  movie: Movie;
  showId: string;
  dateId: string;
  dateLabel: string;
  cinema: (typeof cinemas)[number];
  time: string;
  backHref: Href;
}) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [selected, setSelected] = useState<string[]>([]);
  const [receipt, setReceipt] = useState<string[] | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { getReserved, reserve, status, retry } = useDemoBookings();
  const wide = width >= 850;
  const taken = getTakenSeats(showId);
  const unavailable = new Set([...taken, ...getReserved(showId)]);

  function toggleSeat(seat: string) {
    if (saving || unavailable.has(seat)) return;
    setSelected((current) =>
      current.includes(seat) ? current.filter((value) => value !== seat) : sortSeats([...current, seat]),
    );
    setError('');
  }

  async function confirmSelection() {
    if (saving) return;
    setSaving(true);
    const poster = movie.image && typeof movie.image === 'object' && 'uri' in movie.image
      ? movie.image.uri : undefined;
    const result = await reserve({
      showId, movieId: movie.id, title: movie.title, poster, date: dateId,
      cinema: cinema.name, time, seats: selected, total: selected.length * cinema.price,
    }, taken);
    setSaving(false);
    if (result === 'taken') {
      setSelected(selected.filter((seat) => !getReserved(showId).includes(seat)));
      setError('A selected seat is already taken. Check the seat map and try again.');
      return;
    }
    if (result === 'error') {
      setError('Could not save your selection. Please try again.');
      return;
    }
    setReceipt(selected);
  }

  if (status !== 'ready') {
    return (
      <Page booking backHref={backHref}>
        <Text accessibilityRole="header" style={styles.title}>
          {status === 'loading' ? 'Loading saved selections…' : 'Could not load saved selections'}
        </Text>
        {status === 'error' && <ActionButton label="Retry" onPress={retry} style={styles.button} />}
      </Page>
    );
  }

  if (receipt) {
    return (
      <Page booking backHref="/movies">
        <Stack.Screen options={{ title: 'Seats saved · RFT Cinemas' }} />
        <MotionReveal style={styles.receipt}>
          <Ionicons name="checkmark-circle-outline" size={46} color={colors.accent} />
          <Text accessibilityRole="header" style={styles.title}>
            Seats saved
          </Text>
          <Text style={styles.receiptMovie}>{movie.title}</Text>
          <Text style={styles.muted}>
            {cinema.name} · {dateLabel} · {time} WIB
          </Text>
          <Text style={styles.seatReceipt}>Seats {receipt.join(', ')}</Text>
          <Text style={styles.muted}>{formatPrice(receipt.length * cinema.price)}</Text>
          <Text style={styles.muted}>Saved on this device. No payment was processed or ticket issued.</Text>
          <ActionButton
            label="View tickets"
            onPress={() => router.replace('/tickets')}
            style={styles.button}
          />
          <ActionButton
            label="Back to movies"
            onPress={() => router.replace('/movies')}
            style={styles.button}
          />
        </MotionReveal>
      </Page>
    );
  }

  const summary = (
    <BookingSummary
      compact={!wide}
      seats={selected}
      price={cinema.price}
      error={error}
      saving={saving}
      onConfirm={confirmSelection}
    />
  );

  return (
    <Page booking backHref={backHref} footer={!wide && (selected.length > 0 || error) ? summary : undefined}>
      <Stack.Screen options={{ title: `Choose seats · RFT Cinemas` }} />
      <BookingMovie movie={movie} />
      <View style={styles.show}>
        <View style={styles.showCopy}>
          <Text style={styles.venue}>{cinema.name}</Text>
          <Text style={styles.muted}>
            {dateLabel} · {time} WIB · {formatPrice(cinema.price)} / seat
          </Text>
        </View>
        <ActionButton
          label="Change"
          onPress={() => (router.canGoBack() ? router.back() : router.replace(backHref))}
        />
      </View>
      <Text style={styles.muted}>Sample showtime · Selections are saved on this device</Text>
      <View style={[styles.booking, wide && styles.bookingWide]}>
        <View style={styles.main}>
          <SeatMap selected={selected} taken={unavailable} onToggle={toggleSeat} />
        </View>
        {wide && <View style={styles.sidebar}>{summary}</View>}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 32, fontFamily: displayFont, letterSpacing: -0.8 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  show: {
    padding: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  showCopy: { flex: 1, gap: 5 },
  venue: { color: colors.text, fontSize: 15, fontWeight: '700' },
  booking: { gap: 20 },
  bookingWide: { flexDirection: 'row', alignItems: 'flex-start' },
  main: { flex: 1 },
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
  button: { alignSelf: 'flex-start' },
});
