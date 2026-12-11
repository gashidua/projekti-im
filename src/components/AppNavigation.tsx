import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { usePathname, router } from 'expo-router';
import { fontFamily, palette } from '@/components/design';

const links = [
  { href: '/', label: 'Ballina' }, { href: '/eventet', label: 'Eventet' },
  { href: '/shto-event', label: 'Shto event' }, { href: '/eventet-e-mia', label: 'Eventet e mia' },
  { href: '/profili', label: 'Profili' },
] as const;

export function AppNavigation() {
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  return <View style={styles.shell}><View style={[styles.inner, width < 620 && styles.mobile]}>
    <Pressable accessibilityRole="link" onPress={() => router.push('/')}><Text style={styles.brand}>Mitro<Text style={{ color: palette.blue }}>Events.</Text></Text></Pressable>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.links}>
      {links.map(link => {
        const active = link.href === '/' ? pathname === '/' : pathname === link.href || (link.href === '/shto-event' && pathname.startsWith('/shto-event'));
        return <Pressable key={link.href} accessibilityRole="link" accessibilityState={{ selected: active }} onPress={() => router.push(link.href as never)} style={[styles.link, active && styles.active]}><Text style={[styles.label, active && styles.activeLabel]}>{link.label}</Text></Pressable>;
      })}
    </ScrollView>
  </View></View>;
}

const styles = StyleSheet.create({
  shell: { backgroundColor: '#ffffffed', borderBottomWidth: 1, borderColor: palette.line },
  inner: { width: '100%', maxWidth: 1244, alignSelf: 'center', paddingHorizontal: 20, minHeight: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20 },
  mobile: { flexDirection: 'column', alignItems: 'stretch', justifyContent: 'center', paddingTop: 12, paddingBottom: 8, gap: 6 },
  brand: { color: palette.ink, fontFamily, fontSize: 21, fontWeight: '800' },
  links: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  link: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  active: { backgroundColor: '#eef0ff' },
  label: { color: palette.muted, fontFamily, fontSize: 13, fontWeight: '600' },
  activeLabel: { color: palette.blue },
});
