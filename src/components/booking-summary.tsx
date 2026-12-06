import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, displayFont } from '../constants/theme';
import { formatPrice } from '../lib/showtimes';
import { ActionButton } from './action-button';

type Props = {
  seats: readonly string[];
  price: number;
  compact?: boolean;
  error?: string;
  onConfirm: () => void;
};

export function BookingSummary({ seats, price, compact, error, onConfirm }: Props) {
  const total = formatPrice(seats.length * price);

  return (
    <View style={compact ? styles.bar : styles.panel}>
      {!compact && (
        <Text accessibilityRole="header" style={styles.heading}>
          Your booking
        </Text>
      )}
      <View style={compact && styles.barRow}>
        <View style={compact ? styles.barCopy : styles.seats} accessibilityLiveRegion="polite">
          <Text style={styles.details} numberOfLines={compact ? 1 : undefined}>
            {seats.length ? seats.join(', ') : 'Select your seats'}
          </Text>
          {compact && <Text style={styles.total}>{total}</Text>}
        </View>
        {compact && <ActionButton label="Confirm demo" disabled={!seats.length} onPress={onConfirm} />}
      </View>
      {!compact && (
        <>
          <View style={styles.totalRow}>
            <Text style={styles.details}>Total</Text>
            <Text style={styles.total}>{total}</Text>
          </View>
          <ActionButton
            label="Confirm demo booking"
            icon="arrow-forward"
            disabled={!seats.length}
            onPress={onConfirm}
          />
          <View style={styles.note}>
            <Ionicons name="information-circle-outline" size={16} color={colors.muted} />
            <Text style={styles.details}>Demo booking. No payment.</Text>
          </View>
        </>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: colors.surface,
  },
  heading: { color: colors.text, fontFamily: displayFont, fontSize: 27 },
  seats: { paddingBottom: 13, borderBottomWidth: 1, borderBottomColor: colors.border },
  details: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  total: { color: colors.text, fontSize: 20, fontWeight: '800' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bar: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 4,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  barRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  barCopy: { flex: 1 },
  error: { color: '#FFADAD', fontSize: 12 },
});
