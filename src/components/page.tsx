import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout } from '../constants/theme';
import { city } from '../data/cinemas';
import { MotionPressable } from './motion';

const links = [
  { href: '/', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { href: '/movies', label: 'Movies', icon: 'film-outline', activeIcon: 'film' },
] as const;

export function Page({
  children,
  footer,
  booking = false,
}: {
  children: ReactNode;
  footer?: ReactNode;
  booking?: boolean;
}) {
  const { width } = useWindowDimensions();
  const compact = width < 680;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={[styles.shell, styles.headerContent, compact && styles.compactHeader]}>
          {compact && booking ? (
            <Link href="/movies" dismissTo asChild>
              <MotionPressable accessibilityLabel="Movies" style={styles.back}>
                <Ionicons name="arrow-back" size={20} color={colors.text} />
                <Text style={styles.brandName}>Movies</Text>
              </MotionPressable>
            </Link>
          ) : (
            <Link href="/" asChild>
              <MotionPressable accessibilityLabel="Framehouse home" style={styles.brand}>
                <View style={styles.brandIcon}>
                  <Ionicons name="film-outline" size={20} color={colors.ink} />
                </View>
                <Text style={styles.brandName}>Framehouse</Text>
              </MotionPressable>
            </Link>
          )}
          {!compact && <Navigation />}
          <View style={styles.location}>
            <Ionicons name="location-outline" size={16} color={colors.muted} />
            <Text style={styles.city}>{city}</Text>
          </View>
        </View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll}>
        <View style={[styles.shell, styles.content, compact && styles.compactContent]}>{children}</View>
      </ScrollView>
      {footer ?? (compact && !booking ? <Navigation compact /> : null)}
    </SafeAreaView>
  );
}

function Navigation({ compact }: { compact?: boolean }) {
  const pathname = usePathname();
  return (
    <View accessibilityRole="navigation" style={compact ? styles.dock : styles.nav}>
      {links.map(({ href, label, icon, activeIcon }) => {
        const active = href === '/' ? pathname === '/' : pathname !== '/';
        return (
          <Link
            key={href}
            href={href}
            dismissTo={active === false && pathname.startsWith('/booking/')}
            asChild
          >
            <MotionPressable
              accessibilityLabel={label}
              accessibilityState={{ selected: active }}
              style={StyleSheet.flatten([
                compact ? styles.dockItem : styles.navItem,
                active && (compact ? styles.dockActive : styles.navActive),
              ])}
            >
              {compact && (
                <Ionicons
                  name={active ? activeIcon : icon}
                  size={21}
                  color={active ? colors.accent : colors.muted}
                />
              )}
              <Text style={[styles.navText, active && styles.navTextActive]}>{label}</Text>
            </MotionPressable>
          </Link>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  shell: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.gutter,
  },
  header: { borderBottomWidth: 1, borderBottomColor: colors.border },
  headerContent: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  compactHeader: { minHeight: 58, paddingHorizontal: 16 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 48, flexShrink: 1 },
  brandIcon: { backgroundColor: colors.accent, padding: 5, borderRadius: 7 },
  brandName: { color: colors.text, fontSize: 17, fontWeight: '800', letterSpacing: -0.5, flexShrink: 1 },
  back: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 },
  nav: { flexDirection: 'row', gap: 8, alignSelf: 'stretch' },
  navItem: {
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  navActive: { borderBottomColor: colors.accent },
  navText: { color: colors.muted, fontSize: 13, fontWeight: '700' },
  navTextActive: { color: colors.text },
  dock: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  dockItem: {
    flex: 1,
    maxWidth: 160,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 3,
    borderRadius: 9,
  },
  dockActive: { backgroundColor: colors.raised },
  location: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  city: { fontSize: 13, color: colors.muted, fontWeight: '600', flexShrink: 1 },
  scroll: { flex: 1 },
  content: { paddingTop: 24, paddingBottom: 40, gap: 24 },
  compactContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 28, gap: 20 },
});
