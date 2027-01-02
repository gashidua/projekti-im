import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Platform, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { LocalizedText as Text } from '@/components/LocalizedUI';
import { useLanguage } from '@/lib/language';
import { SymbolView } from 'expo-symbols';
import type { Event, EventCategory } from '@/types/event';
import { categoryPhotos } from '@/data/category-photos';

export const palette = { navy: '#090B09', ink: '#F5F5F0', blue: '#8FA653', violet: '#687D36', pink: '#B3A66A', lavender: '#191F16', muted: '#A6AA9D', line: '#343D2C', paper: '#090B09', white: '#191F16' };
export const gradients = { primary: 'linear-gradient(115deg, #8FA653, #687D36)', warm: 'linear-gradient(115deg, #B3A66A, #687D36)', navy: 'linear-gradient(120deg, #090B09, #191F16)' };
export const fontFamily = Platform.select({ ios: 'System', android: 'sans-serif', default: '"Segoe UI", system-ui, -apple-system, sans-serif' });
export const categories: Record<EventCategory, { icon: string; ios: string; color: string; soft: string }> = {
  'Muzikë': { icon: 'music_note', ios: 'music.note', color: '#8FA653', soft: '#252D1D' },
  'Teatër': { icon: 'theater_comedy', ios: 'theatermasks', color: '#B3A66A', soft: '#2B2A1F' },
  'Ceremoni': { icon: 'celebration', ios: 'sparkles', color: '#687D36', soft: '#232A1B' },
  'Lojëra': { icon: 'sports_esports', ios: 'gamecontroller', color: '#8FA653', soft: '#252D1D' },
  'Sport': { icon: 'sports_basketball', ios: 'basketball', color: '#B3A66A', soft: '#2B2A1F' },
  'Aktivitet': { icon: 'event', ios: 'calendar', color: '#8FA653', soft: '#252D1D' },
};
const icons: Record<string, { ios: string; web: string; android: string }> = {
  home: { ios: 'house', web: 'home', android: 'home' },
  search: { ios: 'magnifyingglass', web: 'search', android: 'search' },
  pin: { ios: 'mappin.and.ellipse', web: 'location_on', android: 'location_on' },
  calendar: { ios: 'calendar', web: 'calendar_month', android: 'calendar_month' },
  clock: { ios: 'clock', web: 'schedule', android: 'schedule' },
  arrow: { ios: 'arrow.up.right', web: 'north_east', android: 'north_east' },
  bell: { ios: 'bell', web: 'notifications', android: 'notifications' },
  heart: { ios: 'heart', web: 'favorite_border', android: 'favorite_border' },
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
export function useReducedMotion() {
  const [reduce, setReduce] = useState(true);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (active) setReduce(value); }).catch(() => {});
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => { active = false; listener.remove(); };
  }, []);
  return reduce;
}
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export function MotionPressable({ children, style, lift = 3, ...props }: Omit<PressableProps, 'children' | 'style'> & { children: ReactNode; style?: StyleProp<ViewStyle>; lift?: number }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false), [pressed, setPressed] = useState(false);
  const [y] = useState(() => new Animated.Value(0)), [scale] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const targetY = hover && !props.disabled ? -lift : 0;
    const targetScale = pressed && !props.disabled ? 0.985 : 1;
    if (reduce) { y.setValue(0); scale.setValue(1); return; }
    const animation = Animated.parallel([
      Animated.timing(y, { toValue: targetY, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(scale, { toValue: targetScale, duration: 140, useNativeDriver: Platform.OS !== 'web' }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [hover, pressed, reduce, lift, props.disabled, y, scale]);
  return <AnimatedPressable {...props} onHoverIn={e => { setHover(true); props.onHoverIn?.(e); }} onHoverOut={e => { setHover(false); props.onHoverOut?.(e); }} onPressIn={e => { setPressed(true); props.onPressIn?.(e); }} onPressOut={e => { setPressed(false); props.onPressOut?.(e); }} style={[style, { transform: [{ translateY: y }, { scale }], opacity: props.disabled ? 0.5 : 1 }]}>{children}</AnimatedPressable>;
}
export function Action({ children, onPress, secondary = false, disabled = false, style, icon }: { children: ReactNode; onPress: () => void; secondary?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>; icon?: string }) {
  return <MotionPressable accessibilityRole="button" disabled={disabled} onPress={onPress} lift={2} style={[ui.action, secondary && ui.secondary, style]}><Text style={[ui.actionText, secondary && { color: palette.ink }]}>{children}</Text>{icon && <Icon name={icon} color={secondary ? palette.blue : '#fff'} size={18} />}</MotionPressable>;
}
export function FadeIn({ children }: { children: ReactNode }) {
  const [opacity] = useState(() => new Animated.Value(1));
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) { opacity.setValue(1); return; }
    opacity.setValue(0);
    const animation = Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: Platform.OS !== 'web' });
    animation.start();
    return () => animation.stop();
  }, [opacity, reduce]);
  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}
export function EventArtwork({ event, hero = false, height }: { event?: Event; hero?: boolean; height?: number }) {
  const { t } = useLanguage();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = event?.foto_url || event?.imazhi_url || event?.image_url;
  const category = categories[event?.kategoria || 'Muzikë'] || categories['Muzikë'];
  const representative = !url || failedUrl === url;
  return <View style={[ui.art, hero && { height: 360 }, height !== undefined && { height }, { backgroundColor: category.color }]}>
    <Image source={representative ? categoryPhotos[event?.kategoria || 'Muzikë'] || categoryPhotos['Muzikë'] : { uri: url }} onError={representative ? undefined : () => setFailedUrl(url ?? null)} accessibilityLabel={representative ? t(`Foto përfaqësuese: ${event?.kategoria || 'Muzikë'}`) : event?.titulli} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="cover" />
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundImage: 'linear-gradient(180deg, rgba(9,11,9,0.02) 45%, rgba(9,11,9,0.68))' }]} />
    {representative && <Text style={[ui.fallbackLabel, hero && { top: 12, bottom: undefined }]}>Foto përfaqësuese</Text>}
  </View>;
}
export function Badge({ category }: { category: EventCategory }) {
  const item = categories[category] || categories['Muzikë'];
  return <View style={[ui.badge, { backgroundColor: item.soft, borderColor: `${item.color}18` }]}><Icon name={category} color={item.color} size={14} /><Text style={{ fontFamily, color: item.color, fontSize: 12, fontWeight: '600' }}>{category}</Text></View>;
}
export function Skeletons() {
  const [opacity] = useState(() => new Animated.Value(1));
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) { opacity.setValue(1); return; }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(opacity, { toValue: 0.45, duration: 900, isInteraction: false, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(opacity, { toValue: 1, duration: 900, isInteraction: false, useNativeDriver: Platform.OS !== 'web' }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [opacity, reduce]);
  return <Animated.View accessibilityLabel="Duke ngarkuar eventet" style={{ opacity, flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>{[0, 1, 2].map(i => <View key={i} style={[ui.panel, { flex: 1, minWidth: 220, gap: 18 }]}><View style={{ height: 200, backgroundColor: '#252D1D', borderRadius: 14 }} /><View style={{ height: 20, width: '70%', backgroundColor: '#252D1D', borderRadius: 6 }} /><View style={{ height: 14, backgroundColor: '#20271B', borderRadius: 6 }} /><View style={{ height: 14, width: '55%', backgroundColor: '#20271B', borderRadius: 6 }} /></View>)}</Animated.View>;
}
export const ui = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.paper },
  container: { width: '100%', maxWidth: 1200, alignSelf: 'center', paddingHorizontal: 22, paddingBottom: 44, gap: 28 },
  panel: { backgroundColor: '#191F16', padding: 24, borderRadius: 22, borderWidth: 1, borderColor: '#343D2C', boxShadow: '0 12px 34px rgba(2,5,2,0.32)' },
  title: { fontFamily, color: palette.ink, fontSize: 30, fontWeight: '700', letterSpacing: -0.9 },
  body: { fontFamily, color: palette.muted, fontSize: 15, lineHeight: 25 },
  eyebrow: { color: palette.violet, fontSize: 11, letterSpacing: 2, fontWeight: '800' },
  input: { fontFamily, minHeight: 52, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: '#343D2C', color: palette.ink, backgroundColor: '#111610', fontSize: 15 },
  action: { minHeight: 50, paddingHorizontal: 22, paddingVertical: 14, borderRadius: 14, backgroundColor: palette.blue, backgroundImage: gradients.primary, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', boxShadow: '0 7px 20px rgba(104,125,54,0.24)' },
  secondary: { backgroundColor: '#232A1B', backgroundImage: 'none', borderWidth: 1, borderColor: '#4B5930', boxShadow: 'none' },
  actionText: { fontFamily, color: '#fff', fontSize: 14, fontWeight: '600', flexShrink: 1 },
  art: { height: 224, overflow: 'hidden', justifyContent: 'center', alignItems: 'center', backgroundColor: '#687D36' },
  fallbackLabel: { position: 'absolute', bottom: 12, right: 14, color: '#F5F5F0', backgroundColor: '#090B09AA', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontSize: 10 },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', gap: 6, alignItems: 'center', borderRadius: 30, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 7 },
});
