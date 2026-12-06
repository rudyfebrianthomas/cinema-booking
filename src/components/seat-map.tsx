import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, displayFont } from '../constants/theme';
import { seatLegend, seatNumbers, seatRows } from '../data/cinemas';

type Props = {
  selected: readonly string[];
  taken: ReadonlySet<string>;
  onToggle: (seat: string) => void;
};

const gap = 4;
const rowLabelWidth = 14;
const minSeatWidth = 23;
const rowSpacing = rowLabelWidth + gap * (seatNumbers.length + 2);

export function SeatMap({ selected, taken, onToggle }: Props) {
  const [width, setWidth] = useState(0);
  const seatWidth = Math.min(
    37,
    Math.max(minSeatWidth, Math.floor((width - rowSpacing) / seatNumbers.length)),
  );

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
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={width < rowSpacing + seatNumbers.length * minSeatWidth}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.seats}>
            {seatRows.map((row) => (
              <View key={row} style={styles.row}>
                <Text style={styles.rowLabel}>{row}</Text>
                {seatNumbers.map((number) => {
                  const id = `${row}${number}`;
                  const isTaken = taken.has(id);
                  const isSelected = selected.includes(id);
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="checkbox"
                      accessibilityLabel={`Seat ${id}`}
                      accessibilityState={{ disabled: isTaken, checked: isSelected }}
                      disabled={isTaken}
                      onPress={() => onToggle(id)}
                      style={({ pressed }) => [
                        styles.seat,
                        { width: seatWidth, height: seatWidth + 4 },
                        number === 6 && styles.aisle,
                        isTaken && styles.taken,
                        isSelected && styles.selected,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.seatText,
                          isTaken && styles.takenText,
                          isSelected && styles.selectedText,
                        ]}
                      >
                        {number}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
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
    gap: 20,
    paddingVertical: 15,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
  },
  heading: { color: colors.text, fontFamily: displayFont, fontSize: 28, letterSpacing: -0.5 },
  screen: {
    width: '78%',
    maxWidth: 420,
    alignSelf: 'center',
    alignItems: 'center',
    gap: 8,
    paddingTop: 2,
  },
  screenLine: {
    width: '100%',
    height: 13,
    borderTopWidth: 3,
    borderTopColor: colors.accent,
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
  },
  screenLabel: {
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 10,
    fontWeight: '700',
  },
  scrollContent: { flexGrow: 1, justifyContent: 'center' },
  seats: { gap: 6 },
  row: { flexDirection: 'row', gap, alignItems: 'center' },
  rowLabel: { width: rowLabelWidth, color: colors.muted, fontSize: 11, fontWeight: '800' },
  seat: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.raised,
    borderColor: '#55565D',
    borderWidth: 1,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  aisle: { marginLeft: gap * 2 },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  taken: { backgroundColor: '#313137', borderColor: '#313137' },
  pressed: { borderColor: colors.accent, opacity: 0.8 },
  seatText: { fontSize: 11, color: colors.text, fontWeight: '700' },
  selectedText: { color: colors.ink },
  takenText: { color: '#9B979E' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 15 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  swatch: { width: 13, height: 13 },
  legendText: { color: colors.muted, fontSize: 11 },
});
