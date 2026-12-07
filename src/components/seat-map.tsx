import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, displayFont } from '../constants/theme';
import { seatLegend, seatNumbers, seatRows } from '../data/cinemas';
import { MotionPressable } from './motion';

type Props = {
  selected: readonly string[];
  taken: ReadonlySet<string>;
  onToggle: (seat: string) => void;
};

type Row = (typeof seatRows)[number];

const gap = 4;
const rowLabelWidth = 14;
const rowSpacing = rowLabelWidth + gap * (seatNumbers.length + 2);

export function SeatMap({ selected, taken, onToggle }: Props) {
  const [width, setWidth] = useState(0);
  const seatWidth = Math.min(40, Math.max(16, Math.floor((width - rowSpacing) / seatNumbers.length)));

  const renderSeat = (row: Row, number: number) => {
    const id = `${row}${number}`;
    const unavailable = taken.has(id);
    const checked = selected.includes(id);

    return (
      <MotionPressable
        key={id}
        accessibilityRole="checkbox"
        accessibilityLabel={`Seat ${id}`}
        accessibilityState={{ disabled: unavailable, checked }}
        aria-checked={checked}
        disabled={unavailable}
        onPress={() => onToggle(id)}
        style={[
          styles.seat,
          { width: seatWidth, height: Math.max(28, seatWidth + 5) },
          number === 6 && styles.aisle,
          unavailable && styles.taken,
          checked && styles.selected,
        ]}
      >
        <Text style={[styles.seatText, unavailable && styles.takenText, checked && styles.selectedText]}>
          {number}
        </Text>
      </MotionPressable>
    );
  };

  return (
    <View style={styles.panel}>
      <Text accessibilityRole="header" style={styles.heading}>
        Choose your seats
      </Text>
      <View style={styles.screen}>
        <View style={styles.screenLine} />
        <Text style={styles.screenLabel}>Screen</Text>
      </View>
      <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
        <View style={styles.seats}>
          {seatRows.map((row) => (
            <View key={row} style={styles.row}>
              <Text style={styles.rowLabel}>{row}</Text>
              {seatNumbers.map((number) => renderSeat(row, number))}
            </View>
          ))}
        </View>
      </View>
      <View style={styles.legend}>
        {seatLegend.map(({ state, label }) => (
          <View key={state} style={styles.legendItem}>
            <View style={[styles.seat, styles.swatch, state !== 'available' && styles[state]]} />
            <Text style={styles.legendText}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: 14,
    padding: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
  },
  heading: {
    flexShrink: 1,
    color: colors.text,
    fontFamily: displayFont,
    fontSize: 27,
    letterSpacing: -0.65,
  },
  screen: { width: '76%', maxWidth: 420, alignSelf: 'center', alignItems: 'center', gap: 6 },
  screenLine: {
    width: '100%',
    height: 7,
    borderTopWidth: 2,
    borderTopColor: colors.muted,
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
  },
  screenLabel: { color: colors.muted, fontSize: 12 },
  seats: { gap: 5, alignItems: 'center' },
  row: { flexDirection: 'row', gap, alignItems: 'center' },
  rowLabel: { width: rowLabelWidth, color: colors.muted, fontSize: 11, fontWeight: '800' },
  seat: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.raised,
    borderColor: '#6A6971',
    borderWidth: 1,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  aisle: { marginLeft: gap * 2 },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  taken: { backgroundColor: '#303137', borderColor: '#303137' },
  seatText: { fontSize: 11, color: colors.text, fontWeight: '700' },
  selectedText: { color: colors.ink },
  takenText: { color: '#ABA9AE' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 13 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  swatch: { width: 13, height: 13 },
  legendText: { color: colors.muted, fontSize: 12 },
});
