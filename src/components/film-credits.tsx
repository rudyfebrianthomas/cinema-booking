import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, displayFont } from '../constants/theme';
import type { Credit } from '../lib/jikan-details';
import { MotionPressable } from './motion';

type Props = { title: string; credits?: Credit[]; error?: boolean; detailLabel: string };

export function FilmCredits({ title, credits, error, detailLabel }: Props) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? credits : credits?.slice(0, 8);
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        {title}
      </Text>
      {error ? (
        <Text style={styles.muted}>Could not load {title.toLowerCase()}.</Text>
      ) : credits ? (
        credits.length ? (
          <>
            <View style={styles.grid}>
              {visible?.map((credit, index) => (
                <View key={`${credit.name}-${index}`} style={styles.credit}>
                  {credit.image ? (
                    <Image source={{ uri: credit.image }} style={styles.image} accessible={false} />
                  ) : (
                    <View style={styles.image} />
                  )}
                  <View style={styles.copy}>
                    <Text style={styles.name}>{credit.name}</Text>
                    {credit.description ? (
                      <Text style={styles.muted}>
                        {detailLabel}
                        {credit.description}
                      </Text>
                    ) : null}
                  </View>
                </View>
              ))}
            </View>
            {credits.length > 8 && (
              <MotionPressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setExpanded(!expanded)}
                style={styles.more}
              >
                <Text style={styles.moreText}>
                  {expanded ? 'Show less' : `Show all ${title.toLowerCase()}`}
                </Text>
              </MotionPressable>
            )}
          </>
        ) : (
          <Text style={styles.muted}>No {title.toLowerCase()} information available.</Text>
        )
      ) : (
        <Text style={styles.muted}>Loading {title.toLowerCase()}…</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 16 },
  heading: { color: colors.text, fontFamily: displayFont, fontSize: 28 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  credit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 140,
    flexGrow: 1,
    flexBasis: '45%',
    maxWidth: 330,
  },
  image: { width: 54, height: 65, borderRadius: 8, backgroundColor: colors.raised },
  copy: { flex: 1, gap: 4 },
  name: { color: colors.text, fontSize: 14, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  more: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  moreText: { color: colors.accent, fontSize: 14, fontWeight: '700' },
});
