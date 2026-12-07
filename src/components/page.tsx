import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, usePathname, useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout } from '../constants/theme';
import { catalogueSource } from '../lib/jikan';
import { MotionPressable } from './motion';

const links = [
  { href: '/', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { href: '/movies', label: 'Movies', icon: 'film-outline', activeIcon: 'film' },
  { href: '/tickets', label: 'Tickets', icon: 'ticket-outline', activeIcon: 'ticket' },
] as const;

export function Page({
  children,
  footer,
  booking = false,
  backHref = '/movies',
}: {
  children: ReactNode;
  footer?: ReactNode;
  booking?: boolean;
  backHref?: Href;
}) {
  const { width, height } = useWindowDimensions();
  const router = useRouter();
  const compact = width < 680;

  return (
    <SafeAreaView style={[styles.safeArea, Platform.OS === 'web' && { maxHeight: height }]}>
      <View style={styles.header}>
        <View style={[styles.shell, styles.headerContent, compact && styles.compactHeader]}>
          {compact && booking ? (
            <MotionPressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => (router.canGoBack() ? router.back() : router.replace(backHref))}
              style={styles.back}
            >
              <Ionicons name="arrow-back" size={20} color={colors.text} />
              <Text style={styles.brandName}>Back</Text>
            </MotionPressable>
          ) : (
            <Link href="/" asChild>
              <MotionPressable accessibilityLabel="RFT Cinemas home" style={styles.brand}>
                <View style={styles.brandIcon}>
                  <Ionicons name="film-outline" size={20} color={colors.ink} />
                </View>
                <Text style={styles.brandName}>RFT Cinemas</Text>
              </MotionPressable>
            </Link>
          )}
          {!compact && <Navigation />}
        </View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll}>
        <View style={[styles.shell, styles.content, compact && styles.compactContent]}>
          {children}
          <View accessibilityRole="footer" style={styles.siteFooter}>
            <Text style={styles.footerNote}>
              <Text style={styles.footerBrand}>RFT Cinemas</Text> · Film data from {catalogueSource}
            </Text>
          </View>
        </View>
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
        const active = href === '/'
          ? pathname === '/'
          : href === '/tickets'
            ? pathname === '/tickets'
            : pathname !== '/' && pathname !== '/tickets';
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
  siteFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  footerBrand: { color: colors.text, fontWeight: '700' },
  footerNote: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  scroll: { flex: 1 },
  content: { paddingTop: 24, paddingBottom: 24, gap: 24 },
  compactContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 20, gap: 20 },
});
