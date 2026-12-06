import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../constants/theme';
import { MotionPressable } from './motion';

type Props = {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function ActionButton({ label, onPress, icon, disabled, style }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.button, style, focused && styles.focused, disabled && styles.dimmed]}
    >
      <Text style={styles.label}>{label}</Text>
      {icon && <Ionicons name={icon} size={18} color={colors.ink} />}
    </MotionPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.accent,
    minHeight: 50,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  focused: { borderColor: colors.text },
  dimmed: { opacity: 0.55 },
  label: { color: colors.ink, fontSize: 14, fontWeight: '800' },
});
