import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { cinemas } from '../data/cinemas';
import { formatPrice, getShowDates } from '../lib/showtimes';
import { MotionPressable } from './motion';

type Cinema = (typeof cinemas)[number];
export type Showtime = { dateId: string; cinema: Cinema; time: string };

type Props = {
  dates: ReturnType<typeof getShowDates>;
  value: Showtime;
  onChange: (showtime: Showtime) => void;
};

export function ShowtimePicker({ dates, value, onChange }: Props) {
  return (
    <View style={styles.picker}>
      <View style={styles.group}>
        <Text accessibilityRole="header" style={styles.heading}>
          Date
        </Text>
        <View style={styles.options}>
          {dates.map((date) => (
            <Option
              key={date.id}
              label={`${date.day}, ${date.label}`}
              primary={date.day}
              detail={date.label}
              selected={value.dateId === date.id}
              onPress={() => onChange({ ...value, dateId: date.id })}
            />
          ))}
        </View>
      </View>
      <View style={styles.group}>
        <Text accessibilityRole="header" style={styles.heading}>
          Cinema
        </Text>
        <View style={styles.options}>
          {cinemas.map((cinema) => (
            <Option
              key={cinema.id}
              label={cinema.name}
              primary={cinema.name}
              detail={cinema.area}
              selected={cinema.id === value.cinema.id}
              onPress={() => {
                if (cinema.id !== value.cinema.id) onChange({ ...value, cinema, time: cinema.times[0] });
              }}
            />
          ))}
        </View>
      </View>
      <View style={styles.group}>
        <View style={styles.timeHeading}>
          <Text accessibilityRole="header" style={styles.heading}>
            Showtime
          </Text>
          <Text style={styles.price}>{formatPrice(value.cinema.price)} / seat</Text>
        </View>
        <View style={styles.options}>
          {value.cinema.times.map((time) => (
            <Option
              key={time}
              label={`${time} WIB`}
              primary={time}
              selected={value.time === time}
              onPress={() => onChange({ ...value, time })}
            />
          ))}
          <View style={styles.zone}>
            <Ionicons name="time-outline" size={15} color={colors.muted} />
            <Text style={styles.price}>WIB</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function Option({
  label,
  primary,
  detail,
  selected,
  onPress,
}: {
  label: string;
  primary: string;
  detail?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={[styles.option, selected && styles.optionSelected]}
    >
      <Text style={[styles.primary, selected && styles.textSelected]}>{primary}</Text>
      {detail && <Text style={[styles.detail, selected && styles.textSelected]}>{detail}</Text>}
    </MotionPressable>
  );
}

const styles = StyleSheet.create({
  picker: { gap: 18 },
  group: { gap: 7 },
  heading: { fontSize: 15, fontWeight: '800', color: colors.text },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  option: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    minWidth: 52,
    gap: 2,
    paddingVertical: 7,
    paddingHorizontal: 10,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
  },
  optionSelected: { backgroundColor: colors.raised, borderColor: colors.accent },
  primary: { color: colors.text, fontSize: 12, fontWeight: '700' },
  detail: { color: colors.muted, fontSize: 10 },
  textSelected: { color: colors.accent },
  timeHeading: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  price: { color: colors.muted, fontSize: 11 },
  zone: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
