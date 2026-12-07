import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors, displayFont } from '../constants/theme';
import { getShowDates } from '../lib/showtimes';
import { ActionButton } from './action-button';
import { ShowtimePicker, type Showtime } from './showtime-picker';

type Props = {
  movieId: string;
  dates: ReturnType<typeof getShowDates>;
  show: Showtime;
  onChange: (show: Showtime) => void;
};

export function ShowtimeSelection({ movieId, dates, show, onChange }: Props) {
  const router = useRouter();

  return (
    <View style={styles.card}>
      <View style={styles.intro}>
        <Text accessibilityRole="header" style={styles.title}>
          Choose a showtime
        </Text>
        <Text style={styles.muted}>Sample showtimes and prices</Text>
      </View>
      <ShowtimePicker dates={dates} value={show} onChange={onChange} />
      <ActionButton
        label="Choose seats"
        icon="arrow-forward"
        onPress={() =>
          router.push({
            pathname: '/booking/[movieId]',
            params: { movieId, dateId: show.dateId, cinemaId: show.cinema.id, time: show.time },
          })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontFamily: displayFont, fontSize: 32, letterSpacing: -0.6 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 20 },
  card: {
    maxWidth: 660,
    width: '100%',
    alignSelf: 'center',
    gap: 24,
    padding: 20,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
  },
  intro: { gap: 6 },
});
