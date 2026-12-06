import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../constants/theme';

export function TrailerPlayer({ videoId }: { videoId: string }) {
  return (
    <View style={styles.frame}>
      {createElement('iframe', {
        title: 'YouTube trailer',
        src: `https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&rel=0`,
        allow:
          'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
        allowFullScreen: true,
        referrerPolicy: 'strict-origin-when-cross-origin',
        style: { width: '100%', height: '100%', border: 0 },
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 16 / 9,
    overflow: 'hidden',
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
});
