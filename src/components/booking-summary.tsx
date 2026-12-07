import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { formatPrice } from '../lib/showtimes';
import { ActionButton } from './action-button';

type Props = {
  seats: readonly string[];
  price: number;
  error?: string;
  saving?: boolean;
  onConfirm: () => void;
};

export function BookingSummary({ seats, price, error, saving, onConfirm }: Props) {
  const total = formatPrice(seats.length * price);

  return (
    <View style={styles.bar}>
      <View style={styles.barRow}>
        <View style={styles.barCopy} accessibilityLiveRegion="polite">
          <Text style={styles.details} numberOfLines={1}>
            {seats.length ? seats.join(', ') : 'Select your seats'}
          </Text>
          <Text style={styles.total}>{total}</Text>
        </View>
        <ActionButton label={saving ? 'Saving…' : 'Buy ticket'} disabled={!seats.length || saving} onPress={onConfirm} />
      </View>
      <Text style={styles.details}>Saved on this device. No payment is processed.</Text>
      {!!error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  details: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  total: { color: colors.text, fontSize: 20, fontWeight: '800' },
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
