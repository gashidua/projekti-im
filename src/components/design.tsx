import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Image, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { Event, EventCategory } from '@/types/event';
import { categoryPhotos } from '@/data/category-photos';

export const palette = { ink: '#111b40', blue: '#3455eb', violet: '#7751dc', muted: '#69718b', line: '#e7e9f3', paper: '#f6f7fc' };
export const categories: Record<EventCategory, { icon: string; ios: string; color: string; soft: string }> = {
  'Muzikë': { icon: 'music_note', ios: 'music.note', color: '#7150cc', soft: '#f0eaff' },
  'Teatër': { icon: 'theater_comedy', ios: 'theatermasks', color: '#cc507f', soft: '#ffedf4' },
  'Ceremoni': { icon: 'celebration', ios: 'sparkles', color: '#b47a19', soft: '#fff5df' },
  'Lojëra': { icon: 'sports_esports', ios: 'gamecontroller', color: '#3771d4', soft: '#eaf1ff' },
  'Sport': { icon: 'sports_basketball', ios: 'basketball', color: '#188475', soft: '#e4f6ef' },
};
const icons: Record<string, { ios: string; web: string; android: string }> = {
  search: { ios: 'magnifyingglass', web: 'search', android: 'search' },
  pin: { ios: 'mappin.and.ellipse', web: 'location_on', android: 'location_on' },
  calendar: { ios: 'calendar', web: 'calendar_month', android: 'calendar_month' },
  clock: { ios: 'clock', web: 'schedule', android: 'schedule' },
  arrow: { ios: 'arrow.up.right', web: 'north_east', android: 'north_east' },
  bell: { ios: 'bell', web: 'notifications', android: 'notifications' },
  user: { ios: 'person.crop.circle', web: 'account_circle', android: 'account_circle' },
  plus: { ios: 'plus', web: 'add', android: 'add' },
  close: { ios: 'xmark', web: 'close', android: 'close' },
  filter: { ios: 'slider.horizontal.3', web: 'tune', android: 'tune' },
};
export function Icon({ name, color = palette.muted, size = 20 }: { name: string; color?: string; size?: number }) {
  const category = categories[name as EventCategory];
  const symbol = category ? { ios: category.ios, web: category.icon, android: category.icon } : icons[name] || icons.calendar;
  return <SymbolView name={symbol as React.ComponentProps<typeof SymbolView>['name']} tintColor={color} size={size} fallback={<Text style={{ color, fontSize: size }}>◇</Text>} />;
}
export function Action({ children, onPress, secondary = false, disabled = false, style }: { children: ReactNode; onPress: () => void; secondary?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const [hover, setHover] = useState(false);
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)} style={({ pressed }) => [ui.action, secondary && ui.secondary, hover && { opacity: 0.88, transform: [{ translateY: -2 }] }, pressed && { transform: [{ scale: 0.98 }] }, disabled && { opacity: 0.5 }, style]}><Text style={[ui.actionText, secondary && { color: palette.ink }]}>{children}</Text></Pressable>;
}
export function FadeIn({ children }: { children: ReactNode }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(reduce => {
      if (!active || reduce) return;
      opacity.setValue(0);
      Animated.timing(opacity, { toValue: 1, duration: 450, useNativeDriver: Platform.OS !== 'web' }).start();
    });
    return () => { active = false; opacity.stopAnimation(); };
  }, [opacity]);
  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}
export function EventArtwork({ event, hero = false }: { event?: Event; hero?: boolean }) {
  const [failed, setFailed] = useState(false);
  const url = event?.foto_url || event?.imazhi_url || event?.image_url;
  useEffect(() => setFailed(false), [url]);
  const category = categories[event?.kategoria || 'Muzikë'] || categories['Muzikë'];
  const representative = !url || failed;
  return <View style={[ui.art, hero && { height: 360 }, { backgroundColor: category.color }]}>
    <Image source={representative ? categoryPhotos[event?.kategoria || 'Muzikë'] || categoryPhotos['Muzikë'] : { uri: url }} onError={representative ? undefined : () => setFailed(true)} accessibilityLabel={representative ? `Foto përfaqësuese: ${event?.kategoria || 'Muzikë'}` : event?.titulli} style={StyleSheet.absoluteFill} resizeMode="cover" />
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundImage: 'linear-gradient(180deg, rgba(21,27,61,0.02) 45%, rgba(21,27,61,0.6))' }]} />
    {representative && <Text style={ui.fallbackLabel}>Foto përfaqësuese</Text>}
  </View>;
}
export function Badge({ category }: { category: EventCategory }) {
  const item = categories[category] || categories['Muzikë'];
  return <View style={[ui.badge, { backgroundColor: item.soft }]}><Icon name={category} color={item.color} size={14} /><Text style={{ color: item.color, fontSize: 12, fontWeight: '700' }}>{category}</Text></View>;
}
export function Skeletons() {
  return <View accessibilityLabel="Duke ngarkuar eventet" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>{[0, 1, 2].map(i => <View key={i} style={[ui.panel, { flex: 1, minWidth: 240, gap: 18 }]}><View style={{ height: 170, backgroundColor: '#e8e9f4', borderRadius: 14 }} /><View style={{ height: 20, width: '70%', backgroundColor: '#e8e9f4', borderRadius: 6 }} /><View style={{ height: 14, backgroundColor: '#eff0f7', borderRadius: 6 }} /><View style={{ height: 14, width: '55%', backgroundColor: '#eff0f7', borderRadius: 6 }} /></View>)}</View>;
}
export const ui = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.paper },
  container: { width: '100%', maxWidth: 1200, alignSelf: 'center', paddingHorizontal: 22, paddingBottom: 44, gap: 28 },
  panel: { backgroundColor: '#fff', padding: 24, borderRadius: 22, borderWidth: 1, borderColor: palette.line, boxShadow: '0 8px 32px rgba(24,35,77,0.04)' },
  title: { color: palette.ink, fontSize: 30, fontWeight: '800', letterSpacing: -1 },
  body: { color: palette.muted, fontSize: 15, lineHeight: 24 },
  eyebrow: { color: palette.violet, fontSize: 11, letterSpacing: 2, fontWeight: '800' },
  input: { minHeight: 50, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 1, borderColor: palette.line, color: palette.ink, backgroundColor: '#f9faff', fontSize: 15 },
  action: { minHeight: 48, paddingHorizontal: 22, paddingVertical: 14, borderRadius: 12, backgroundColor: palette.blue, alignItems: 'center', justifyContent: 'center' },
  secondary: { backgroundColor: '#eef0fa' },
  actionText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  art: { height: 224, overflow: 'hidden', justifyContent: 'center', alignItems: 'center', backgroundColor: '#353270' },
  artSymbol: { transform: [{ rotate: '-12deg' }], opacity: 0.8 },
  orbit: { position: 'absolute', borderWidth: 1, borderColor: '#ffffff30', width: 330, height: 330, borderRadius: 200, right: -110, top: -35 },
  artLabel: { position: 'absolute', bottom: 26, left: 22, color: '#ffffffdd', fontWeight: '800', fontSize: 12, letterSpacing: 3 },
  fallbackLabel: { position: 'absolute', bottom: 12, right: 14, color: '#fff', backgroundColor: '#151b3d99', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontSize: 10 },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', gap: 5, alignItems: 'center', borderRadius: 7, paddingHorizontal: 9, paddingVertical: 6 },
});
