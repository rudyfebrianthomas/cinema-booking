import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../constants/theme';
import { DemoBookingsProvider } from '../hooks/use-demo-bookings';

export default function RootLayout() {
  return (
    <DemoBookingsProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
      />
    </DemoBookingsProvider>
  );
}
