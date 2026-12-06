import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout } from '../constants/theme';
import { city } from '../data/cinemas';

const links = [
  { href: '/', label: 'Home' },
  { href: '/movies', label: 'Movies' },
] as const;

export function Page({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const pathname = usePathname();
  const { width } = useWindowDimensions();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={[styles.shell, styles.headerContent]}>
          <Link href="/" asChild>
            <Pressable accessibilityLabel="Framehouse home" style={styles.brand}>
              <View style={styles.brandIcon}>
                <Ionicons name="film-outline" size={19} color={colors.ink} />
              </View>
              <Text style={styles.brandName}>Framehouse</Text>
            </Pressable>
          </Link>
          <View style={styles.nav}>
            {links.map(({ href, label }) => {
              const active = href === '/' ? pathname === '/' : pathname !== '/';
              return (
                <Link key={href} href={href} asChild>
                  <Pressable
                    accessibilityState={{ selected: active }}
                    style={StyleSheet.flatten([styles.navItem, active && styles.navActive])}
                  >
                    <Text style={[styles.navText, active && styles.navTextActive]}>{label}</Text>
                  </Pressable>
                </Link>
              );
            })}
          </View>
          <View accessibilityLabel={city} style={styles.location}>
            <Ionicons name="location-outline" size={16} color={colors.accent} />
            {width >= 365 && <Text style={styles.city}>{city}</Text>}
          </View>
        </View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll}>
        <View style={[styles.shell, styles.content]}>{children}</View>
      </ScrollView>
      {footer}
    </SafeAreaView>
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
    minHeight: 69,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  brandIcon: { backgroundColor: colors.accent, padding: 6, borderRadius: 7 },
  brandName: { color: colors.text, fontSize: 17, fontWeight: '800', letterSpacing: -0.6 },
  nav: { flexDirection: 'row', gap: 6, alignSelf: 'stretch' },
  navItem: {
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  navActive: { borderBottomColor: colors.accent },
  navText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  navTextActive: { color: colors.text },
  location: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  city: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  scroll: { flex: 1 },
  content: { paddingTop: 28, paddingBottom: 48, gap: 28 },
});
