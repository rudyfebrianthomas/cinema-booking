import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useRouter } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '../components/action-button';
import { Page } from '../components/page';
import { colors, displayFont } from '../constants/theme';
import { useDemoBookings } from '../hooks/use-demo-bookings';
import { formatPrice } from '../lib/showtimes';

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric',
});

export default function TicketsRoute() {
  const router = useRouter();
  const { tickets, status, retry } = useDemoBookings();

  return (
    <Page>
      <Stack.Screen options={{ title: 'Tickets · RFT Cinemas' }} />
      <View style={styles.intro}>
        <Text accessibilityRole="header" style={styles.title}>Your tickets</Text>
        <Text style={styles.muted}>Saved on this device. No payment has been processed or ticket issued.</Text>
      </View>
      {status === 'loading' && <Text style={styles.muted}>Loading saved selections…</Text>}
      {status === 'error' && (
        <View style={styles.empty}>
          <Text style={styles.heading}>Could not load saved selections</Text>
          <ActionButton label="Retry" onPress={retry} />
        </View>
      )}
      {status === 'ready' && tickets.length === 0 && (
        <View style={styles.empty}>
          <Ionicons name="ticket-outline" size={32} color={colors.accent} />
          <Text style={styles.heading}>No saved selections yet</Text>
          <Text style={styles.muted}>Choose a film and save your seats to see them here.</Text>
          <ActionButton label="Browse movies" onPress={() => router.push('/movies')} />
        </View>
      )}
      {status === 'ready' && [...tickets].reverse().map((ticket) => (
        <View key={ticket.id} style={styles.card}>
          <View style={styles.cardTop}>
            {ticket.poster ? (
              <Image source={{ uri: ticket.poster }} style={styles.poster} />
            ) : (
              <View style={[styles.poster, styles.posterPlaceholder]}><Ionicons name="film-outline" size={24} color={colors.muted} /></View>
            )}
            <View style={styles.cardInfo}>
              <Text style={styles.eyebrow}>SAVED SELECTION</Text>
              <Text accessibilityRole="header" style={styles.movie}>{ticket.title}</Text>
              <Text style={styles.muted}>{ticket.cinema}</Text>
              <Text style={styles.muted}>{dateFormatter.format(new Date(`${ticket.date}T00:00:00Z`))} · {ticket.time} WIB</Text>
            </View>
          </View>
          <View style={styles.cardBottom}>
            <View style={styles.bottomItem}>
              <Text style={styles.label}>SEATS</Text>
              <Text style={styles.value}>{ticket.seats.join(', ')}</Text>
            </View>
            <View style={styles.totalItem}>
              <Text style={styles.label}>TOTAL</Text>
              <Text style={styles.value}>{formatPrice(ticket.total)}</Text>
            </View>
          </View>
        </View>
      ))}
    </Page>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 8 },
  title: { color: colors.text, fontSize: 32, fontFamily: displayFont, letterSpacing: -0.8 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  heading: { color: colors.text, fontSize: 18, fontWeight: '700' },
  empty: { gap: 12, alignItems: 'flex-start', padding: 22, borderWidth: 1, borderColor: colors.border, borderRadius: 14, backgroundColor: colors.surface },
  card: { maxWidth: 700, width: '100%', borderWidth: 1, borderColor: colors.border, borderRadius: 14, backgroundColor: colors.surface, overflow: 'hidden' },
  cardTop: { flexDirection: 'row', padding: 16, gap: 14 },
  poster: { width: 76, height: 110, borderRadius: 8, backgroundColor: colors.raised },
  posterPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, gap: 5 },
  eyebrow: { color: colors.accent, fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  movie: { color: colors.text, fontSize: 17, fontWeight: '800', lineHeight: 22 },
  cardBottom: { flexDirection: 'row', gap: 12, borderTopWidth: 1, borderTopColor: colors.border, padding: 16 },
  bottomItem: { flex: 1, gap: 5 },
  totalItem: { alignItems: 'flex-end', gap: 5 },
  label: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 0.7 },
  value: { color: colors.text, fontSize: 14, fontWeight: '700' },
});
