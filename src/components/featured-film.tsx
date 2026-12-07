import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, displayFont } from '../constants/theme';
import type { Movie } from '../data/movies';
import { movieMetadata } from '../lib/movie-metadata';
import { ActionButton } from './action-button';
import { MotionPressable, MotionReveal } from './motion';

type Props = {
  film: Movie;
  position: number;
  count: number;
  onChange: (position: number) => void;
  onBook: () => void;
};

export function FeaturedFilm({ film, position, count, onChange, onBook }: Props) {
  return (
    <View style={styles.hero}>
      <MotionReveal key={film.id} style={styles.frame}>
        {film.image && (
          <Image
            source={film.image}
            style={styles.art}
            resizeMode="cover"
            accessible={false}
          />
        )}
        <LinearGradient
          colors={['#10111300', '#10111335', '#101113FA']}
          locations={[0, 0.38, 0.91]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.copy}>
          <Text style={styles.kicker}>Featured release</Text>
          <Text
            accessibilityRole="header"
            numberOfLines={3}
            style={styles.title}
          >
            {film.title}
          </Text>
          <Text style={styles.metadata}>{movieMetadata(film, true) || 'Anime film'}</Text>
          <ActionButton label="View movie" icon="arrow-forward" onPress={onBook} style={styles.action} />
        </View>
      </MotionReveal>
      {count > 1 && (
        <View style={styles.controls}>
          <MotionPressable
            accessibilityRole="button"
            accessibilityLabel="Previous featured film"
            onPress={() => onChange((position + count - 1) % count)}
            style={styles.control}
          >
            <Ionicons name="chevron-back" size={18} color={colors.text} />
          </MotionPressable>
          <Text accessibilityLiveRegion="polite" style={styles.count}>
            {position + 1} / {count}
          </Text>
          <MotionPressable
            accessibilityRole="button"
            accessibilityLabel="Next featured film"
            onPress={() => onChange((position + 1) % count)}
            style={styles.control}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.text} />
          </MotionPressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 450,
    borderRadius: 16,
    overflow: 'hidden',
    borderColor: colors.border,
    borderWidth: 1,
    backgroundColor: colors.surface,
  },
  frame: { flex: 1, justifyContent: 'flex-end' },
  art: { position: 'absolute', width: '100%', height: '100%', top: 0, right: 0 },
  copy: { gap: 10, padding: 18, paddingTop: 155, paddingBottom: 26 },
  kicker: { color: colors.text, fontSize: 12, fontWeight: '700' },
  title: {
    color: colors.text,
    fontFamily: displayFont,
    fontSize: 37,
    lineHeight: 42,
    letterSpacing: -1.2,
  },
  metadata: { color: colors.text, fontSize: 14, lineHeight: 20 },
  action: { alignSelf: 'flex-start', marginTop: 4 },
  controls: {
    position: 'absolute',
    right: 12,
    top: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9,
    backgroundColor: '#101113EF',
  },
  control: { alignItems: 'center', justifyContent: 'center', minWidth: 48, minHeight: 48 },
  count: { color: colors.text, fontSize: 12, fontVariant: ['tabular-nums'] },
});
