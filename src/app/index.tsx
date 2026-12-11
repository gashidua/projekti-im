import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import type { User } from '@supabase/supabase-js';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import { eventCategories, type Event, type EventCategory } from '@/types/event';
import { Action, Badge, categories, fontFamily, gradients, MotionPressable, EventArtwork, FadeIn, Icon, palette, Skeletons, ui } from '@/components/design';
import { DatePickerField, TimePickerField } from '@/components/DateTimeFields';
import { filterEvents } from '@/lib/event-filters';

export default function Index() {
  const { width } = useWindowDimensions();
  const compact = width < 700;
  const columns = width >= 1050 ? 3 : width >= 700 ? 2 : 1;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const containerY = useRef(0);
  const resultsY = useRef(0);
  const [events, setEvents] = useState<Event[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true), [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(''), [location, setLocation] = useState(''), [date, setDate] = useState(''), [time, setTime] = useState('');
  const [category, setCategory] = useState<EventCategory | null>(null);
  const [descending, setDescending] = useState(false), [comingSoon, setComingSoon] = useState(false), [mine, setMine] = useState(false), [notifications, setNotifications] = useState(false);
  const loadEvents = useCallback(async () => {
    if (!supabase) { setError(supabaseConfigError); setLoading(false); setRefreshing(false); return; }
    setError(null);
    try {
      const { data, error } = await supabase.rpc('eventet_aktive');
      if (error) { setError(`Nuk u lexuan eventet: ${error.message}`); setEvents([]); }
      else setEvents(data ?? []);
    } catch { setError('Lidhja dështoi. Kontrollo internetin dhe provo përsëri.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);
  useFocusEffect(useCallback(() => { void loadEvents(); }, [loadEvents]));
  useEffect(() => {
    const timer = setInterval(() => void loadEvents(), 30_000);
    return () => clearInterval(timer);
  }, [loadEvents]);
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getSession().then(({ data }) => { if (active) setUser(data.session?.user ?? null); }).catch(() => {});
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { setUser(session?.user ?? null); });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [loadEvents]);
  const visible = filterEvents(events, { search, location, date, time, comingSoon, category, descending, mine, userId: user?.id });
  const explore = () => scroll.current?.scrollTo({ y: containerY.current + resultsY.current, animated: true });
  const reset = () => { setSearch(''); setCategory(null); setDate(''); setTime(''); setComingSoon(false); setLocation(''); setDescending(false); };
  const home = () => { setMine(false); scroll.current?.scrollTo({ y: 0, animated: true }); };
  const openEvent = (e: Event) => router.push({ pathname: '/event/[id]', params: { id: String(e.id) } });
  return <KeyboardAvoidingView style={ui.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void loadEvents(); }} />}>
      <View style={s.navShell}><View style={s.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel="MitroEvents, ballina" onPress={home} style={s.logo}><View style={s.logoMark}><Icon name="calendar" color="#fff" /></View><Text style={s.logoText}>Mitro<Text style={{ color: palette.blue }}>Events.</Text></Text></Pressable>
        <View style={[s.navLinks, compact && { width: '100%', gap: 8, justifyContent: 'space-between' }]}>
          {!compact && <Pressable accessibilityRole="button" onPress={home}><Text style={s.navText}>Ballina</Text></Pressable>}
          <Pressable accessibilityRole="link" onPress={() => router.push('/eventet' as never)}><Text style={s.navText}>Eventet</Text></Pressable>
          <Pressable accessibilityRole="link" onPress={() => router.push('/eventet-e-mia' as never)}><Text style={s.navText}>Eventet e mia</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Njoftime: eventet e afërta" onPress={() => setNotifications(true)} style={s.iconButton}><Icon name="bell" color={palette.ink} /></Pressable>
          <Pressable accessibilityRole="link" onPress={() => router.push('/profili' as never)} style={s.profile}><Icon name="user" color={palette.blue} /><Text style={s.profileText}>{user ? 'Profili' : compact ? 'Hyr' : 'Hyr / Regjistrohu'}</Text></Pressable>
        </View>
      </View></View>
      <View style={ui.container} onLayout={e => { containerY.current = e.nativeEvent.layout.y; }}>
        <FadeIn><View style={[s.hero, { padding: compact ? 24 : width < 1050 ? 32 : 46, flexDirection: compact ? 'column' : 'row' }]}>
          <View style={s.heroGlow} /><View style={[s.heroCopy, { width: compact ? '100%' : '53%', flexShrink: 1 }]}>
            <View style={s.cityTag}><View style={s.dot} /><Text style={s.cityText}>QYTETI YT. MOMENTET E TUA.</Text></View>
            <Text style={[s.heroTitle, { fontFamily, fontSize: width < 360 ? 32 : compact ? 36 : width < 1050 ? 44 : 62, lineHeight: width < 360 ? 39 : compact ? 43 : width < 1050 ? 52 : 68 }]}>Dil nga rutina.{'\n'}<Text style={{ color: '#bca7ff' }}>Jeto Mitrovicën.</Text></Text>
            <Text style={s.heroBody}>Nga ritmi i muzikës te emocionet e tribunës. Zbulo çfarë po ndodh dhe gjej planin tënd të radhës.</Text>
            <Action onPress={explore} icon="arrow" style={{ alignSelf: 'flex-start', backgroundImage: gradients.warm }}>Eksploro eventet</Action>
            <View style={s.meta}><Icon name="pin" color="#c7b6ff" size={16} /><Text style={{ color: '#c4cce5', fontFamily, fontSize: 12, flexShrink: 1 }}>Mitrovicë, Kosovë  •  Një qytet, shumë përvoja</Text></View>
          </View>
          <View style={[s.heroVisual, compact && { flex: 0, marginLeft: 0, marginTop: 28, width: '100%' }]}><View style={[s.heroPhoto, compact && { transform: [{ rotate: '0deg' }] }]}><EventArtwork event={events[0]} hero height={compact ? 220 : 360} /><View style={s.glass}><Text style={s.glassLabel}>{events[0] ? 'I RADHËS NË QYTET' : 'ZBULO QYTETIN'}</Text><Text numberOfLines={2} style={s.glassTitle}>{events[0]?.titulli || 'Përvoja që ia vlejnë'}</Text>{events[0] && <Text style={s.glassDate}>{events[0].data} · {events[0].ora.slice(0, 5)}</Text>}</View></View>{!compact && <View style={s.floatingTag}><Icon name="calendar" color={palette.violet} /><Text style={{ color: palette.ink, fontFamily, fontSize: 11, fontWeight: '700' }}>Momenti yt i radhës</Text></View>}</View>
        </View></FadeIn>
        <View style={s.searchBar}><Icon name="search" color={palette.blue} size={23} /><TextInput accessibilityLabel="Kërko sipas emrit të eventit" placeholder="Çfarë dëshiron të përjetosh?" placeholderTextColor={palette.muted} value={search} onChangeText={setSearch} onSubmitEditing={explore} style={s.searchInput} returnKeyType="search" /><Action onPress={explore} icon="search">{compact ? 'Kërko' : 'Gjej eventin'}</Action></View>
        <View style={s.sectionHead}><View style={{ gap: 8 }}><Text style={ui.eyebrow}>NDIQ INTERESAT E TUA</Text><Text style={s.sectionTitle}>Çfarë të frymëzon?</Text></View><Text style={s.smallNote}>5 kategori për të eksploruar</Text></View>
        <View style={s.categoryGrid}>{eventCategories.map(name => <CategoryTile key={name} name={name} count={events.filter(e => e.kategoria === name).length} selected={category === name} onPress={() => { setCategory(category === name ? null : name); explore(); }} />)}</View>
        <View onLayout={e => { resultsY.current = e.nativeEvent.layout.y; }} style={{ gap: 22 }}>
          <View style={s.sectionHead}><View style={{ gap: 8 }}><Text style={ui.eyebrow}>PLANI YT FILLON KËTU</Text><Text style={s.sectionTitle}>{mine ? 'Eventet e mia' : 'Në horizont'}</Text><Text style={ui.body}>{mine ? 'Eventet e ardhshme që ke publikuar.' : 'Zbulo eventet e ardhshme në Mitrovicë.'}</Text></View><Action secondary icon="plus" onPress={() => router.push('/shto-event' as never)}>Shto event</Action></View>
          <View style={s.filters}><View style={s.filterHeading}><Icon name="filter" color={palette.blue} /><Text style={{ flex: 1, color: palette.ink, fontWeight: '700' }}>Filtro eventet</Text><Pressable accessibilityRole="button" onPress={reset}><Text style={{ color: palette.blue, fontFamily, fontSize: 12 }}>Pastro filtrat</Text></Pressable></View>
            <View style={s.filterRow}>
              <View style={s.filterField}><DatePickerField label="DATA E EVENTIT" value={date} onChange={value => { setDate(value); setComingSoon(false); }} /></View>
              <View style={s.filterField}><TimePickerField label="ORA E EVENTIT" value={time} onChange={value => { setTime(value); setComingSoon(false); }} /></View>
              <View style={s.filterField}><Text style={s.label}>LOKACIONI</Text><View style={s.filterInput}><Icon name="pin" size={18} /><TextInput accessibilityLabel="Filtro lokacionin" placeholder="Kërko vendin…" placeholderTextColor={palette.muted} value={location} onChangeText={setLocation} style={s.inlineInput} /></View></View>
              <View style={s.filterField}><Text style={s.label}>RENDITJA</Text><Action secondary onPress={() => setDescending(!descending)}>{descending ? 'Data: më të vonat ↓' : 'Data: më të afërtat ↑'}</Action></View>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9 }}>
              <Pressable accessibilityRole="button" accessibilityState={{ selected: comingSoon }} onPress={() => { const activate = !comingSoon; setComingSoon(activate); if (activate) { setDate(''); setTime(''); setDescending(false); } }} style={[s.chip, comingSoon && s.comingSoonChip]}><Text style={{ fontFamily, fontSize: 12, fontWeight: '700', color: comingSoon ? '#fff' : palette.violet }}>✦  Coming Soon</Text></Pressable>
              {comingSoon && <Text style={s.smallNote}>Eventet që ende nuk kanë filluar, nga më i afërti.</Text>}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}><View style={{ flexDirection: 'row', gap: 8 }}>{[null, ...eventCategories].map(name => <Pressable key={name || 'all'} accessibilityRole="button" accessibilityState={{ selected: category === name }} onPress={() => setCategory(name)} style={[s.chip, category === name && { backgroundColor: palette.ink }]}><Text style={{ fontFamily, fontSize: 12, fontWeight: '600', color: category === name ? '#fff' : palette.muted }}>{name || 'Të gjitha'}</Text></Pressable>)}</View></ScrollView>
          </View>
          <Text accessibilityLiveRegion="polite" style={s.smallNote}>{loading ? 'Duke gjetur eventet…' : `${visible.length} evente të gjetura`}</Text>
          {loading ? <Skeletons /> : error ? <View style={[ui.panel, { gap: 16 }]}><Text style={s.sectionTitle}>Nuk u lexuan eventet</Text><Text selectable style={ui.body}>{error}</Text><Action onPress={() => { setLoading(true); void loadEvents(); }}>Provo përsëri</Action></View> : mine && !user ? <View style={[ui.panel, { gap: 16 }]}><Text style={s.sectionTitle}>Hap hapësirën tënde</Text><Text style={ui.body}>Hyr në llogari për të parë eventet që ke publikuar.</Text><Action onPress={() => router.push('/hyrja')}>Hyr në llogari</Action></View> : !visible.length ? <View style={[ui.panel, { gap: 16 }]}><Icon name="calendar" size={36} color={palette.violet} /><Text style={s.sectionTitle}>{comingSoon ? 'S’ka evente të planifikuara së shpejti' : 'Ende asnjë event këtu'}</Text><Text style={ui.body}>{comingSoon ? 'Kur të shtohen evente të ardhshme, do t’i shohësh këtu sipas radhës.' : mine ? 'Eventet që publikon do të shfaqen këtu. Eventet ekzistuese pa pronar nuk shfaqen në këtë listë.' : 'Provo një kërkim tjetër ose pastro filtrat.'}</Text><Action secondary onPress={reset}>Pastro filtrat</Action></View> : <View style={s.eventGrid}>{visible.map(event => <View key={event.id} style={{ width: columns === 3 ? '31.9%' : columns === 2 ? '48.5%' : '100%' }}><EventCard event={event} onPress={() => openEvent(event)} /></View>)}</View>}
        </View>
        <View style={s.footer}><Text style={s.logoText}>Mitro<Text style={{ color: palette.blue }}>Events.</Text></Text><Text style={s.smallNote}>Qyteti është më i bukur kur e përjetojmë bashkë.</Text><Text style={s.smallNote}>Mitrovicë, Kosovë</Text></View>
      </View>
    </ScrollView>
    <Modal visible={notifications} transparent animationType="fade" onRequestClose={() => setNotifications(false)}><View style={s.modalBackdrop}><View style={[ui.panel, { width: '100%', maxWidth: 480, maxHeight: '80%', gap: 20 }]}><View style={s.sectionHead}><Text style={s.sectionTitle}>Eventet e afërta</Text><Pressable accessibilityRole="button" accessibilityLabel="Mbyll njoftimet" onPress={() => setNotifications(false)} style={s.iconButton}><Icon name="close" /></Pressable></View><Text style={ui.body}>Një vështrim i shpejtë te eventet e radhës.</Text><ScrollView>{events.slice(0, 5).map(e => <Pressable key={e.id} accessibilityRole="button" onPress={() => { setNotifications(false); openEvent(e); }} style={s.notification}><Badge category={e.kategoria} />{e.status && <Text style={[s.eventStatus, e.status === 'Po luhet tani' && s.liveEventStatus]}>{e.status}</Text>}<Text style={{ color: palette.ink, fontFamily, fontSize: 16, fontWeight: '700' }}>{e.titulli}</Text><Text style={ui.body}>{e.data} · {e.ora.slice(0, 5)}</Text></Pressable>)}{!events.length && <Text style={ui.body}>{loading ? 'Duke ngarkuar…' : error ? 'Eventet nuk u lexuan. Provo përsëri në listë.' : 'Ende nuk ka evente të ardhshme.'}</Text>}</ScrollView></View></View></Modal>
  </KeyboardAvoidingView>;
}
function CategoryTile({ name, count, selected, onPress }: { name: EventCategory; count: number; selected: boolean; onPress: () => void }) {
  const [hover, setHover] = useState(false), item = categories[name];
  return <MotionPressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)} style={[s.categoryTile, { borderColor: selected ? item.color : palette.line, backgroundColor: selected || hover ? item.soft : '#fff' }]}><View style={[s.categoryIcon, { backgroundColor: item.soft }]}><Icon name={name} color={item.color} size={25} /></View><Text style={{ fontFamily, fontSize: 16, fontWeight: '700', color: palette.ink }}>{name}</Text><Text style={s.smallNote}>{count} evente</Text></MotionPressable>;
}
function EventCard({ event, onPress }: { event: Event; onPress: () => void }) {
  const [hover, setHover] = useState(false), date = new Date(`${event.data}T00:00:00`);
  return <FadeIn><MotionPressable lift={5} accessibilityRole="button" accessibilityLabel={`Shiko detajet: ${event.titulli}`} onPress={onPress} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)} style={[s.card, hover && { boxShadow: '0 20px 44px rgba(21,27,61,0.12)' }]}><View><EventArtwork event={event} /><View style={s.dateStamp}><Text style={{ color: palette.ink, fontFamily, fontSize: 21, fontWeight: '800' }}>{date.getDate()}</Text><Text style={{ color: palette.violet, fontWeight: '700', fontFamily, fontSize: 9 }}>{date.toLocaleDateString('sq', { month: 'short' }).toUpperCase()}</Text></View></View><View style={s.cardContent}>{event.status && <Text style={[s.eventStatus, event.status === 'Po luhet tani' && s.liveEventStatus]}>{event.status}</Text>}<Badge category={event.kategoria} /><Text numberOfLines={2} style={s.cardTitle}>{event.titulli}</Text><Text numberOfLines={2} style={s.cardDescription}>{event.pershkrimi}</Text><View style={s.meta}><Icon name="clock" size={16} /><Text style={s.metaText}>{event.data} · {event.ora.slice(0, 5)}</Text></View><View style={s.meta}><Icon name="pin" size={16} /><Text numberOfLines={1} style={[s.metaText, { flex: 1 }]}>{event.vendi}</Text></View><View style={s.cardBottom}><Text style={{ color: palette.blue, fontFamily, fontSize: 13, fontWeight: '700' }}>Shiko detajet</Text><View style={s.arrowCircle}><Icon name="arrow" color={palette.blue} size={17} /></View></View></View></MotionPressable></FadeIn>;
}
const s = StyleSheet.create({
  navShell: { backgroundColor: '#ffffffed', borderBottomWidth: 1, borderColor: palette.line, marginBottom: 28 }, nav: { width: '100%', maxWidth: 1200, alignSelf: 'center', paddingHorizontal: 22, paddingVertical: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }, logo: { flexDirection: 'row', alignItems: 'center', gap: 9 }, logoMark: { backgroundColor: palette.blue, width: 35, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-7deg' }] }, logoText: { fontFamily, fontSize: 23, fontWeight: '800', letterSpacing: -0.9, color: palette.ink }, navLinks: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 20 }, navText: { color: palette.muted, fontFamily, fontSize: 13, fontWeight: '600' }, profile: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#eff1ff', padding: 10, borderRadius: 10 }, profileText: { color: palette.blue, fontFamily, fontSize: 12, fontWeight: '700' }, iconButton: { padding: 9, borderRadius: 12, backgroundColor: '#f4f5fb' },
  hero: { backgroundColor: '#151B3D', backgroundImage: gradients.navy, borderRadius: 28, minHeight: 425, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' }, heroGlow: { position: 'absolute', width: 380, height: 380, borderRadius: 200, backgroundColor: '#7657c322', right: -100, top: -150 }, heroCopy: { gap: 22, zIndex: 1 }, cityTag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 30, borderWidth: 1, borderColor: '#ffffff30', backgroundColor: '#ffffff0d', paddingHorizontal: 12, paddingVertical: 8 }, dot: { height: 6, width: 6, borderRadius: 4, backgroundColor: '#bfa3ff' }, cityText: { color: '#e0d5ff', fontFamily, fontSize: 9, fontWeight: '700', letterSpacing: 1.4 }, heroTitle: { fontWeight: '700', color: '#fff', letterSpacing: -1.8 }, heroBody: { color: '#c4cce5', fontFamily, fontSize: 16, lineHeight: 26, maxWidth: 410 }, heroVisual: { flex: 1, marginLeft: 36 }, heroPhoto: { borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#ffffff44', transform: [{ rotate: '2deg' }] }, glass: { position: 'absolute', bottom: 18, left: 15, right: 15, padding: 18, borderRadius: 14, backgroundColor: '#121c44db', borderWidth: 1, borderColor: '#ffffff30', gap: 8 }, glassLabel: { color: '#c4a9ff', fontFamily, fontSize: 9, letterSpacing: 1.6, fontWeight: '800' }, glassTitle: { color: '#fff', fontWeight: '700', fontFamily, fontSize: 20 }, glassDate: { color: '#d4d8ec', fontFamily, fontSize: 12 }, floatingTag: { position: 'absolute', top: -16, left: -22, backgroundColor: '#fffffff2', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8, boxShadow: '0 8px 30px #20294330' },
  searchBar: { padding: 12, paddingLeft: 20, borderRadius: 18, backgroundColor: '#fff', borderWidth: 1, borderColor: palette.line, flexDirection: 'row', alignItems: 'center', gap: 10, boxShadow: '0 8px 28px rgba(50,50,100,0.05)', marginTop: -6 }, searchInput: { flex: 1, minWidth: 0, fontFamily, fontSize: 15, color: palette.ink, minHeight: 48 }, sectionHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }, sectionTitle: { color: palette.ink, fontFamily, fontSize: 28, fontWeight: '700', letterSpacing: -0.7 }, smallNote: { color: palette.muted, fontFamily, fontSize: 12, lineHeight: 18 }, categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, categoryTile: { flex: 1, minWidth: 130, padding: 20, borderRadius: 17, borderWidth: 1, gap: 10 }, categoryIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  filters: { borderRadius: 20, padding: 20, borderWidth: 1, borderColor: palette.line, backgroundColor: '#fff', gap: 18 }, filterHeading: { flexDirection: 'row', alignItems: 'center', gap: 9 }, filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 }, filterField: { flex: 1, minWidth: 190, gap: 8 }, label: { color: palette.muted, fontFamily, fontSize: 9, fontWeight: '700', letterSpacing: 1.3 }, filterInput: { flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 12, paddingHorizontal: 12, backgroundColor: '#F7F8FC', minHeight: 48 }, inlineInput: { flex: 1, color: palette.ink, minHeight: 48, fontFamily, fontSize: 14 }, chip: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 24, backgroundColor: '#F0EDFA' }, comingSoonChip: { backgroundColor: palette.violet, borderWidth: 1, borderColor: '#b79cff', boxShadow: '0 4px 14px rgba(121,82,199,0.25)' },
  eventGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 25 }, card: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: palette.line, boxShadow: '0 8px 28px rgba(21,27,61,0.055)' }, dateStamp: { position: 'absolute', top: 16, right: 16, backgroundColor: '#fffffff5', padding: 11, borderRadius: 14, minWidth: 48, alignItems: 'center' }, cardContent: { padding: 22, gap: 14 }, eventStatus: { alignSelf: 'flex-start', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#eef2ff', color: '#3155d9', fontFamily, fontSize: 12, fontWeight: '700' }, liveEventStatus: { backgroundColor: '#feecef', color: '#ae2747' }, cardTitle: { color: palette.ink, fontFamily, fontSize: 21, fontWeight: '700', letterSpacing: -0.45, lineHeight: 28, minHeight: 56 }, cardDescription: { color: palette.muted, fontFamily, fontSize: 14, lineHeight: 23, minHeight: 46 }, meta: { flexDirection: 'row', alignItems: 'center', gap: 7 }, metaText: { color: palette.muted, fontFamily, fontSize: 13, lineHeight: 20 }, cardBottom: { borderTopWidth: 1, borderColor: palette.line, paddingTop: 13, marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, arrowCircle: { backgroundColor: '#eef0ff', padding: 8, borderRadius: 10 }, footer: { borderTopWidth: 1, borderColor: palette.line, paddingTop: 28, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 15 }, modalBackdrop: { flex: 1, backgroundColor: '#0d163eaa', justifyContent: 'center', alignItems: 'center', padding: 20 }, notification: { borderBottomWidth: 1, borderColor: palette.line, paddingVertical: 15, gap: 8 },
});
