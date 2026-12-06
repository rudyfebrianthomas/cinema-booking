import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../constants/theme';
import { DemoBookingsProvider } from '../hooks/use-demo-bookings';
import { ReducedMotionProvider, useReducedMotion } from '../hooks/use-reduced-motion';

export default function RootLayout() {
  return (
    <ReducedMotionProvider>
      <DemoBookingsProvider>
        <StatusBar style="light" />
        <AppStack />
      </DemoBookingsProvider>
    </ReducedMotionProvider>
  );
}

function AppStack() {
  const reduced = useReducedMotion();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: reduced ? 'none' : 'default',
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
