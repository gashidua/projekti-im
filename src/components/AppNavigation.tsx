import { Image, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LocalizedText as Text, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { usePathname, router } from 'expo-router';
import { fontFamily, Icon } from '@/components/design';
import { useAccount } from '@/lib/account';

const links = [
  { href: '/', label: 'Ballina', icon: 'home', adminOnly: false },
  { href: '/eventet', label: 'Eventet', icon: 'calendar', adminOnly: false },
  { href: '/vendet', label: 'Vende për vizitë', icon: 'pin', adminOnly: false },
  { href: '/te-preferuarat', label: 'Të preferuarat', icon: 'heart', adminOnly: false },
  { href: '/shto-event', label: 'Shto event', icon: 'plus', adminOnly: true },
  { href: '/eventet-e-mia', label: 'Eventet e mia', icon: 'user', adminOnly: true },
  { href: '/profili', label: 'Profili', icon: 'user', adminOnly: false },
] as const;

export function AppNavigation() {
  const pathname = usePathname();
  const { isAdmin } = useAccount();
  const { width } = useWindowDimensions();
  return <View style={styles.shell}><View style={[styles.inner, width < 620 && styles.mobile]}>
    <Pressable accessibilityRole="link" accessibilityLabel="MitroEvents, Ballina" onPress={() => router.push('/')} style={styles.brandWrap}><Image source={require('@/assets/images/mitroevents-logo.jpg')} resizeMode="contain" style={styles.mark} /><Text style={styles.brand}>Mitro<Text style={{ color: '#B3A66A' }}>Events.</Text></Text></Pressable>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.links}>
      {links.filter(link => !link.adminOnly || isAdmin).map(link => {
        const profileActive = link.href === '/profili' && (pathname === '/hyrja' || pathname === '/shto-klient');
        const active = pathname === link.href || profileActive ||
          (link.href === '/vendet' && pathname.startsWith('/vendi/')) ||
          (link.href === '/shto-event' && pathname.startsWith('/shto-event'));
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
  mark: { width: 66, height: 44, borderRadius: 8, backgroundColor: '#080907' },
  brand: { color: '#F5F5F0', fontFamily, fontSize: 21, fontWeight: '800' },
  links: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  link: { borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: 'transparent' },
  active: { backgroundColor: '#232A1B', borderColor: '#687D36', boxShadow: '0 0 16px rgba(104,125,54,0.22)' },
  label: { color: '#A6AA9D', fontFamily, fontSize: 13, fontWeight: '600' },
  activeLabel: { color: '#F5F5F0' },
});
