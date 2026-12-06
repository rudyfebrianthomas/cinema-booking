import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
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
  const { width: viewportWidth } = useWindowDimensions();
  const compact = viewportWidth < 600;
  const [width, setWidth] = useState(0);
  const [rowIndex, setRowIndex] = useState(2);
  const [map, setMap] = useState(false);
  const showMap = !compact || map;
  const seatWidth = Math.min(40, Math.max(16, Math.floor((width - rowSpacing) / seatNumbers.length)));

  const renderSeat = (row: Row, number: number, size: number, fullMap: boolean) => {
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
          { width: size, height: fullMap ? Math.max(28, size + 5) : 48 },
          fullMap && number === 6 && styles.aisle,
          unavailable && styles.taken,
          checked && styles.selected,
        ]}
      >
        <Text
          style={[
            styles.seatText,
            !fullMap && styles.largeText,
            unavailable && styles.takenText,
            checked && styles.selectedText,
          ]}
        >
          {fullMap ? number : id}
        </Text>
        {checked && !fullMap && (
          <Ionicons accessible={false} name="checkmark" size={12} color={colors.ink} />
        )}
      </MotionPressable>
    );
  };

  return (
    <View style={styles.panel}>
      <View style={styles.headingRow}>
        <Text accessibilityRole="header" style={styles.heading}>
          Choose your seats
        </Text>
        {compact && (
          <MotionPressable accessibilityRole="button" onPress={() => setMap(!map)} style={styles.mode}>
            <Text style={styles.modeText}>{map ? 'By row' : 'Full map'}</Text>
            <Ionicons name={map ? 'list-outline' : 'grid-outline'} size={15} color={colors.text} />
          </MotionPressable>
        )}
      </View>
      <View style={styles.screen}>
        <View style={styles.screenLine} />
        <Text style={styles.screenLabel}>Screen</Text>
      </View>
      {showMap ? (
        <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
          <View style={styles.seats}>
            {seatRows.map((row) => (
              <View key={row} style={styles.row}>
                <Text style={styles.rowLabel}>{row}</Text>
                {seatNumbers.map((number) => renderSeat(row, number, seatWidth, true))}
              </View>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.rowPicker}>
          <View style={styles.rowControls}>
            <MotionPressable
              accessibilityRole="button"
              accessibilityLabel="Previous row"
              disabled={rowIndex === 0}
              accessibilityState={{ disabled: rowIndex === 0 }}
              onPress={() => setRowIndex(rowIndex - 1)}
              style={[styles.rowButton, rowIndex === 0 && styles.dim]}
            >
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </MotionPressable>
            <Text accessibilityLiveRegion="polite" style={styles.rowTitle}>
              Row {seatRows[rowIndex]}
            </Text>
            <MotionPressable
              accessibilityRole="button"
              accessibilityLabel="Next row"
              disabled={rowIndex === seatRows.length - 1}
              accessibilityState={{ disabled: rowIndex === seatRows.length - 1 }}
              onPress={() => setRowIndex(rowIndex + 1)}
              style={[styles.rowButton, rowIndex === seatRows.length - 1 && styles.dim]}
            >
              <Ionicons name="chevron-forward" size={20} color={colors.text} />
            </MotionPressable>
          </View>
          <View style={styles.largeSeats}>
            {[seatNumbers.slice(0, 5), seatNumbers.slice(5)].map((numbers) => (
              <View key={numbers[0]} style={styles.largeRow}>
                {numbers.map((number) => renderSeat(seatRows[rowIndex], number, 48, false))}
              </View>
            ))}
          </View>
        </View>
      )}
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
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  heading: {
    flexShrink: 1,
    color: colors.text,
    fontFamily: displayFont,
    fontSize: 27,
    letterSpacing: -0.65,
  },
  mode: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    gap: 5,
    paddingHorizontal: 8,
  },
  modeText: { color: colors.text, fontSize: 12, fontWeight: '700' },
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
  largeText: { fontSize: 13 },
  selectedText: { color: colors.ink },
  takenText: { color: '#ABA9AE' },
  rowPicker: { gap: 8, alignItems: 'center' },
  rowControls: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rowButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    backgroundColor: colors.raised,
    borderRadius: 8,
  },
  dim: { opacity: 0.45 },
  rowTitle: { minWidth: 60, textAlign: 'center', color: colors.text, fontSize: 15, fontWeight: '700' },
  largeSeats: { gap: 6, alignItems: 'center' },
  largeRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 13 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  swatch: { width: 13, height: 13 },
  legendText: { color: colors.muted, fontSize: 12 },
});
