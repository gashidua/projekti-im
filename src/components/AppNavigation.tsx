import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { usePathname, router } from 'expo-router';
import { fontFamily, Icon, palette } from '@/components/design';

const links = [
  { href: '/', label: 'Ballina', icon: 'home' }, { href: '/eventet', label: 'Eventet', icon: 'calendar' },
  { href: '/shto-event', label: 'Shto event', icon: 'plus' }, { href: '/eventet-e-mia', label: 'Eventet e mia', icon: 'user' },
  { href: '/profili', label: 'Profili', icon: 'user' },
] as const;

export function AppNavigation() {
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  return <View style={styles.shell}><View style={[styles.inner, width < 620 && styles.mobile]}>
    <Pressable accessibilityRole="link" onPress={() => router.push('/')} style={styles.brandWrap}><View style={styles.mark}><Icon name="calendar" color="#fff" size={17} /></View><Text style={styles.brand}>Mitro<Text style={{ color: '#B3A66A' }}>Events.</Text></Text></Pressable>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.links}>
      {links.map(link => {
        const active = link.href === '/' ? pathname === '/' : pathname === link.href || (link.href === '/shto-event' && pathname.startsWith('/shto-event'));
        return <Pressable key={link.href} accessibilityRole="link" accessibilityState={{ selected: active }} onPress={() => router.push(link.href as never)} style={[styles.link, active && styles.active]}><Icon name={link.icon} color={active ? '#B3A66A' : '#A6AA9D'} size={17} /><Text style={[styles.label, active && styles.activeLabel]}>{link.label}</Text></Pressable>;
      })}
    </ScrollView>
  </View></View>;
}

const styles = StyleSheet.create({
  shell: { backgroundColor: '#111610F5', borderBottomWidth: 1, borderColor: '#343D2C', boxShadow: '0 5px 24px rgba(9,11,9,0.35)' },
  inner: { width: '100%', maxWidth: 1244, alignSelf: 'center', paddingHorizontal: 20, minHeight: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20 },
  mobile: { flexDirection: 'column', alignItems: 'stretch', justifyContent: 'center', paddingTop: 12, paddingBottom: 8, gap: 6 },
  brandWrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.violet, backgroundImage: 'linear-gradient(135deg, #8FA653, #687D36)', boxShadow: '0 0 18px rgba(104,125,54,0.3)' },
  brand: { color: '#F5F5F0', fontFamily, fontSize: 21, fontWeight: '800' },
  links: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  link: { borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: 'transparent' },
  active: { backgroundColor: '#232A1B', borderColor: '#687D36', boxShadow: '0 0 16px rgba(104,125,54,0.22)' },
  label: { color: '#A6AA9D', fontFamily, fontSize: 13, fontWeight: '600' },
  activeLabel: { color: '#F5F5F0' },
});
