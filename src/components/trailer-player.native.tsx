import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors } from '../constants/theme';

export function TrailerPlayer({ videoId }: { videoId: string }) {
  return (
    <View style={styles.frame}>
      <WebView
        source={{ uri: `https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&rel=0` }}
        accessibilityLabel="YouTube trailer"
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        style={styles.player}
      />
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
  player: { flex: 1, backgroundColor: colors.surface },
});
