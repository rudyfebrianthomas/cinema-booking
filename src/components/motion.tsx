import { forwardRef, useEffect, useState, type ComponentRef, type PropsWithChildren } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useReducedMotion } from '../hooks/use-reduced-motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const native = Platform.OS !== 'web';
const ease = Easing.bezier(0.23, 1, 0.32, 1);

type MotionPressableProps = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> };

export const MotionPressable = forwardRef<ComponentRef<typeof Pressable>, MotionPressableProps>(
  function MotionPressable({ children, onPressIn, onPressOut, style, ...props }, ref) {
    const reduced = useReducedMotion();
    const [scale] = useState(() => new Animated.Value(1));
    const [pressed, setPressed] = useState(false);

    function move(toValue: number, duration: number) {
      if (reduced) return;
      Animated.timing(scale, {
        toValue,
        duration,
        easing: ease,
        useNativeDriver: native,
        isInteraction: false,
      }).start();
    }

    useEffect(() => {
      if (reduced) scale.setValue(1);
      return () => scale.stopAnimation();
    }, [reduced, scale]);

    return (
      <AnimatedPressable
        {...props}
        ref={ref}
        style={[style, reduced ? pressed && { opacity: 0.78 } : { transform: [{ scale }] }]}
        onPressIn={(event) => {
          if (reduced) setPressed(true);
          else move(0.96, 100);
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          if (reduced) setPressed(false);
          else move(1, 140);
          onPressOut?.(event);
        }}
      >
        {children}
      </AnimatedPressable>
    );
  },
);

export function MotionReveal({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(reduced ? 1 : 0));

  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }
    const reveal = Animated.timing(progress, {
      toValue: 1,
      duration: 220,
      easing: ease,
      useNativeDriver: native,
      isInteraction: false,
    });
    reveal.start();
    return () => reveal.stop();
  }, [progress, reduced]);

  return (
    <Animated.View
      style={[
        style,
        !reduced && {
          opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.65, 1] }),
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
