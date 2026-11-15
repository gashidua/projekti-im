import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import type { User } from '@supabase/supabase-js';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import { eventCategories, type Event, type EventCategory } from '@/types/event';
import { Action, Badge, categories, EventArtwork, FadeIn, Icon, palette, Skeletons, ui } from '@/components/design';
import { EventForm } from '@/components/EventForm';

function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export default function Index() {
  const { width } = useWindowDimensions();
  const compact = width < 700;
  const columns = width >= 1050 ? 3 : width >= 700 ? 2 : 1;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const containerY = useRef(0);
  const resultsY = useRef(0), formY = useRef(0);
  const [events, setEvents] = useState<Event[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true), [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(''), [location, setLocation] = useState(''), [date, setDate] = useState('');
  const [category, setCategory] = useState<EventCategory | null>(null);
  const [descending, setDescending] = useState(false), [mine, setMine] = useState(false), [notifications, setNotifications] = useState(false);
  const loadEvents = useCallback(async () => {
    if (!supabase) { setError(supabaseConfigError); setLoading(false); setRefreshing(false); return; }
    setError(null);
    try {
      const { data, error } = await supabase.from('eventet').select('*').gte('data', today()).order('data', { ascending: true }).order('ora', { ascending: true });
      if (error) { setError(`Nuk u lexuan eventet: ${error.message}`); setEvents([]); }
      else setEvents(data ?? []);
    } catch { setError('Lidhja dështoi. Kontrollo internetin dhe provo përsëri.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);
  useFocusEffect(useCallback(() => { void loadEvents(); }, [loadEvents]));
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getSession().then(({ data }) => { if (active) setUser(data.session?.user ?? null); }).catch(() => {});
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { setUser(session?.user ?? null); void loadEvents(); });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [loadEvents]);
  const dateInvalid = Boolean(date) && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00`)) || new Date(`${date}T00:00:00`).getDate() !== Number(date.slice(-2)));
  const visible = events.filter(e => (!mine || Boolean(user && e.pronari_id === user.id)) && (!category || e.kategoria === category) && e.titulli.toLocaleLowerCase('sq').includes(search.trim().toLocaleLowerCase('sq')) && e.vendi.toLocaleLowerCase('sq').includes(location.trim().toLocaleLowerCase('sq')) && (!date || dateInvalid || e.data === date)).sort((a, b) => `${a.data}T${a.ora}`.localeCompare(`${b.data}T${b.ora}`) * (descending ? -1 : 1));
  const explore = () => scroll.current?.scrollTo({ y: containerY.current + resultsY.current, animated: true });
  const reset = () => { setSearch(''); setCategory(null); setDate(''); setLocation(''); setDescending(false); };
  const home = () => { setMine(false); scroll.current?.scrollTo({ y: 0, animated: true }); };
  const openEvent = (e: Event) => router.push({ pathname: '/event/[id]', params: { id: String(e.id) } });
  return <KeyboardAvoidingView style={ui.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void loadEvents(); }} />}>
      <View style={s.navShell}><View style={s.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel="MitroEvents, ballina" onPress={home} style={s.logo}><View style={s.logoMark}><Icon name="calendar" color="#fff" /></View><Text style={s.logoText}>Mitro<Text style={{ color: palette.blue }}>Events.</Text></Text></Pressable>
        <View style={s.navLinks}>
          {!compact && <Pressable accessibilityRole="button" onPress={home}><Text style={s.navText}>Ballina</Text></Pressable>}
          <Pressable accessibilityRole="button" onPress={() => { setMine(false); explore(); }}><Text style={[s.navText, !mine && { color: palette.blue }]}>Eventet</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => { setMine(true); explore(); }}><Text style={[s.navText, mine && { color: palette.blue }]}>Eventet e mia</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Njoftime: eventet e afërta" onPress={() => setNotifications(true)} style={s.iconButton}><Icon name="bell" color={palette.ink} /></Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/hyrja')} style={s.profile}><Icon name="user" color={palette.blue} /><Text style={s.profileText}>{user ? 'Profili' : compact ? 'Hyr' : 'Hyr / Regjistrohu'}</Text></Pressable>
        </View>
      </View></View>
      <View style={ui.container} onLayout={e => { containerY.current = e.nativeEvent.layout.y; }}>
        <FadeIn><View style={[s.hero, { padding: compact ? 26 : 46 }]}>
          <View style={s.heroGlow} /><View style={[s.heroCopy, !compact && { width: '53%' }]}>
            <View style={s.cityTag}><View style={s.dot} /><Text style={s.cityText}>QYTETI YT. MOMENTET E TUA.</Text></View>
            <Text style={[s.heroTitle, { fontSize: compact ? 43 : 62, lineHeight: compact ? 49 : 68 }]}>Dil nga rutina.{'\n'}<Text style={{ color: '#bca7ff' }}>Jeto Mitrovicën.</Text></Text>
            <Text style={s.heroBody}>Nga ritmi i muzikës te emocionet e tribunës. Zbulo çfarë po ndodh dhe gjej planin tënd të radhës.</Text>
            <Action onPress={explore} style={{ alignSelf: 'flex-start', backgroundColor: '#fff' }}><Text style={{ color: palette.ink }}>Eksploro eventet  ↗</Text></Action>
            <View style={s.meta}><Icon name="pin" color="#c7b6ff" size={16} /><Text style={{ color: '#c4cce5', fontSize: 12 }}>Mitrovicë, Kosovë  •  Një qytet, shumë përvoja</Text></View>
          </View>
          {!compact && <View style={s.heroVisual}><View style={s.heroPhoto}><EventArtwork event={events[0]} hero /><View style={s.glass}><Text style={s.glassLabel}>{events[0] ? 'I RADHËS NË QYTET' : 'ZBULO QYTETIN'}</Text><Text numberOfLines={2} style={s.glassTitle}>{events[0]?.titulli || 'Përvoja që ia vlejnë'}</Text>{events[0] && <Text style={s.glassDate}>{events[0].data} · {events[0].ora.slice(0, 5)}</Text>}</View></View><View style={s.floatingTag}><Icon name="calendar" color={palette.violet} /><Text style={{ color: palette.ink, fontSize: 11, fontWeight: '700' }}>Momenti yt i radhës</Text></View></View>}
        </View></FadeIn>
        <View style={s.searchBar}><Icon name="search" color={palette.blue} size={23} /><TextInput accessibilityLabel="Kërko sipas emrit të eventit" placeholder="Çfarë dëshiron të përjetosh?" placeholderTextColor={palette.muted} value={search} onChangeText={setSearch} onSubmitEditing={explore} style={s.searchInput} returnKeyType="search" /><Action onPress={explore}>{compact ? 'Kërko' : 'Gjej eventin  →'}</Action></View>
        <View style={s.sectionHead}><View style={{ gap: 8 }}><Text style={ui.eyebrow}>NDIQ INTERESAT E TUA</Text><Text style={s.sectionTitle}>Çfarë të frymëzon?</Text></View><Text style={s.smallNote}>5 kategori për të eksploruar</Text></View>
        <View style={s.categoryGrid}>{eventCategories.map(name => <CategoryTile key={name} name={name} count={events.filter(e => e.kategoria === name).length} selected={category === name} onPress={() => { setCategory(category === name ? null : name); explore(); }} />)}</View>
        <View onLayout={e => { resultsY.current = e.nativeEvent.layout.y; }} style={{ gap: 22 }}>
          <View style={s.sectionHead}><View style={{ gap: 8 }}><Text style={ui.eyebrow}>PLANI YT FILLON KËTU</Text><Text style={s.sectionTitle}>{mine ? 'Eventet e mia' : 'Në horizont'}</Text><Text style={ui.body}>{mine ? 'Eventet e ardhshme që ke publikuar.' : 'Zbulo eventet e ardhshme në Mitrovicë.'}</Text></View><Action secondary onPress={() => scroll.current?.scrollTo({ y: containerY.current + formY.current, animated: true })}>+ Shto event</Action></View>
          <View style={s.filters}><View style={s.filterHeading}><Icon name="filter" color={palette.blue} /><Text style={{ flex: 1, color: palette.ink, fontWeight: '700' }}>Filtro eventet</Text><Pressable accessibilityRole="button" onPress={reset}><Text style={{ color: palette.blue, fontSize: 12 }}>Pastro filtrat</Text></Pressable></View>
            <View style={s.filterRow}>
              <View style={s.filterField}><Text style={s.label}>DATA E EVENTIT</Text><View style={s.filterInput}><Icon name="calendar" size={18} /><TextInput accessibilityLabel="Filtro datën, VVVV-MM-DD" placeholder="VVVV-MM-DD" placeholderTextColor={palette.muted} value={date} onChangeText={setDate} maxLength={10} style={s.inlineInput} /></View></View>
              <View style={s.filterField}><Text style={s.label}>LOKACIONI</Text><View style={s.filterInput}><Icon name="pin" size={18} /><TextInput accessibilityLabel="Filtro lokacionin" placeholder="Kërko vendin…" placeholderTextColor={palette.muted} value={location} onChangeText={setLocation} style={s.inlineInput} /></View></View>
              <View style={s.filterField}><Text style={s.label}>RENDITJA</Text><Action secondary onPress={() => setDescending(!descending)}>{descending ? 'Data: më të vonat ↓' : 'Data: më të afërtat ↑'}</Action></View>
            </View>
            {dateInvalid && <Text accessibilityLiveRegion="polite" style={{ color: '#b54761' }}>Shkruaj një datë të vlefshme: VVVV-MM-DD. Filtri i datës ende nuk është aplikuar.</Text>}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}><View style={{ flexDirection: 'row', gap: 8 }}>{[null, ...eventCategories].map(name => <Pressable key={name || 'all'} accessibilityRole="button" accessibilityState={{ selected: category === name }} onPress={() => setCategory(name)} style={[s.chip, category === name && { backgroundColor: palette.ink }]}><Text style={{ fontSize: 12, fontWeight: '600', color: category === name ? '#fff' : palette.muted }}>{name || 'Të gjitha'}</Text></Pressable>)}</View></ScrollView>
          </View>
          <Text accessibilityLiveRegion="polite" style={s.smallNote}>{loading ? 'Duke gjetur eventet…' : `${visible.length} evente të gjetura`}</Text>
          {loading ? <Skeletons /> : error ? <View style={[ui.panel, { gap: 16 }]}><Text style={s.sectionTitle}>Nuk u lexuan eventet</Text><Text selectable style={ui.body}>{error}</Text><Action onPress={() => { setLoading(true); void loadEvents(); }}>Provo përsëri</Action></View> : mine && !user ? <View style={[ui.panel, { gap: 16 }]}><Text style={s.sectionTitle}>Hap hapësirën tënde</Text><Text style={ui.body}>Hyr në llogari për të parë eventet që ke publikuar.</Text><Action onPress={() => router.push('/hyrja')}>Hyr në llogari</Action></View> : !visible.length ? <View style={[ui.panel, { gap: 16 }]}><Icon name="calendar" size={36} color={palette.violet} /><Text style={s.sectionTitle}>Ende asnjë event këtu</Text><Text style={ui.body}>{mine ? 'Eventet që publikon do të shfaqen këtu. Eventet ekzistuese pa pronar nuk shfaqen në këtë listë.' : 'Provo një kërkim tjetër ose pastro filtrat.'}</Text><Action secondary onPress={reset}>Pastro filtrat</Action></View> : <View style={s.eventGrid}>{visible.map(event => <View key={event.id} style={{ width: columns === 3 ? '31.9%' : columns === 2 ? '48.5%' : '100%' }}><EventCard event={event} onPress={() => openEvent(event)} /></View>)}</View>}
        </View>
        <View onLayout={e => { formY.current = e.nativeEvent.layout.y; }}><EventForm onSaved={() => void loadEvents()} /></View>
        <View style={s.footer}><Text style={s.logoText}>Mitro<Text style={{ color: palette.blue }}>Events.</Text></Text><Text style={s.smallNote}>Qyteti është më i bukur kur e përjetojmë bashkë.</Text><Text style={s.smallNote}>Mitrovicë, Kosovë</Text></View>
      </View>
    </ScrollView>
    <Modal visible={notifications} transparent animationType="fade" onRequestClose={() => setNotifications(false)}><View style={s.modalBackdrop}><View style={[ui.panel, { width: '100%', maxWidth: 480, maxHeight: '80%', gap: 20 }]}><View style={s.sectionHead}><Text style={s.sectionTitle}>Eventet e afërta</Text><Pressable accessibilityRole="button" accessibilityLabel="Mbyll njoftimet" onPress={() => setNotifications(false)} style={s.iconButton}><Icon name="close" /></Pressable></View><Text style={ui.body}>Një vështrim i shpejtë te eventet e radhës.</Text><ScrollView>{events.slice(0, 5).map(e => <Pressable key={e.id} accessibilityRole="button" onPress={() => { setNotifications(false); openEvent(e); }} style={s.notification}><Badge category={e.kategoria} /><Text style={{ color: palette.ink, fontSize: 16, fontWeight: '700' }}>{e.titulli}</Text><Text style={ui.body}>{e.data} · {e.ora.slice(0, 5)}</Text></Pressable>)}{!events.length && <Text style={ui.body}>{loading ? 'Duke ngarkuar…' : error ? 'Eventet nuk u lexuan. Provo përsëri në listë.' : 'Ende nuk ka evente të ardhshme.'}</Text>}</ScrollView></View></View></Modal>
  </KeyboardAvoidingView>;
}
function CategoryTile({ name, count, selected, onPress }: { name: EventCategory; count: number; selected: boolean; onPress: () => void }) {
  const [hover, setHover] = useState(false), item = categories[name];
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)} style={[s.categoryTile, { borderColor: selected ? item.color : palette.line, backgroundColor: selected || hover ? item.soft : '#fff', transform: [{ translateY: hover ? -3 : 0 }] }]}><View style={[s.categoryIcon, { backgroundColor: item.soft }]}><Icon name={name} color={item.color} size={25} /></View><Text style={{ fontSize: 16, fontWeight: '700', color: palette.ink }}>{name}</Text><Text style={s.smallNote}>{count} evente</Text></Pressable>;
}
function EventCard({ event, onPress }: { event: Event; onPress: () => void }) {
  const [hover, setHover] = useState(false), date = new Date(`${event.data}T00:00:00`);
  return <FadeIn><Pressable accessibilityRole="button" accessibilityLabel={`Shiko detajet: ${event.titulli}`} onPress={onPress} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)} style={({ pressed }) => [s.card, (hover || pressed) && { transform: [{ translateY: -4 }], boxShadow: '0 15px 35px rgba(38,38,91,0.13)' }]}><View><EventArtwork event={event} /><View style={s.dateStamp}><Text style={{ color: palette.ink, fontSize: 21, fontWeight: '800' }}>{date.getDate()}</Text><Text style={{ color: palette.violet, fontWeight: '700', fontSize: 9 }}>{date.toLocaleDateString('sq', { month: 'short' }).toUpperCase()}</Text></View></View><View style={s.cardContent}><Badge category={event.kategoria} /><Text numberOfLines={2} style={s.cardTitle}>{event.titulli}</Text><Text numberOfLines={2} style={s.cardDescription}>{event.pershkrimi}</Text><View style={s.meta}><Icon name="clock" size={16} /><Text style={s.metaText}>{event.data} · {event.ora.slice(0, 5)}</Text></View><View style={s.meta}><Icon name="pin" size={16} /><Text numberOfLines={1} style={[s.metaText, { flex: 1 }]}>{event.vendi}</Text></View><View style={s.cardBottom}><Text style={{ color: palette.blue, fontSize: 13, fontWeight: '700' }}>Shiko detajet</Text><View style={s.arrowCircle}><Icon name="arrow" color={palette.blue} size={17} /></View></View></View></Pressable></FadeIn>;
}
const s = StyleSheet.create({
  navShell: { backgroundColor: '#ffffffed', borderBottomWidth: 1, borderColor: palette.line, marginBottom: 28 }, nav: { width: '100%', maxWidth: 1200, alignSelf: 'center', paddingHorizontal: 22, paddingVertical: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }, logo: { flexDirection: 'row', alignItems: 'center', gap: 9 }, logoMark: { backgroundColor: palette.blue, width: 35, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-7deg' }] }, logoText: { fontSize: 23, fontWeight: '800', letterSpacing: -0.9, color: palette.ink }, navLinks: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 20 }, navText: { color: palette.muted, fontSize: 13, fontWeight: '600' }, profile: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#eff1ff', padding: 10, borderRadius: 10 }, profileText: { color: palette.blue, fontSize: 12, fontWeight: '700' }, iconButton: { padding: 9, borderRadius: 12, backgroundColor: '#f4f5fb' },
  hero: { backgroundColor: '#142148', backgroundImage: 'linear-gradient(115deg, #101b40, #202f73, #503a8e)', borderRadius: 28, minHeight: 425, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' }, heroGlow: { position: 'absolute', width: 380, height: 380, borderRadius: 200, backgroundColor: '#7657c322', right: -100, top: -150 }, heroCopy: { gap: 22, zIndex: 1 }, cityTag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 30, borderWidth: 1, borderColor: '#ffffff30', backgroundColor: '#ffffff0d', paddingHorizontal: 12, paddingVertical: 8 }, dot: { height: 6, width: 6, borderRadius: 4, backgroundColor: '#bfa3ff' }, cityText: { color: '#e0d5ff', fontSize: 9, fontWeight: '700', letterSpacing: 1.4 }, heroTitle: { fontWeight: '800', color: '#fff', letterSpacing: -2.3 }, heroBody: { color: '#c4cce5', fontSize: 16, lineHeight: 26, maxWidth: 410 }, heroVisual: { flex: 1, marginLeft: 36 }, heroPhoto: { borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: '#ffffff44', transform: [{ rotate: '3deg' }] }, glass: { position: 'absolute', bottom: 18, left: 15, right: 15, padding: 18, borderRadius: 14, backgroundColor: '#121c44db', borderWidth: 1, borderColor: '#ffffff30', gap: 8 }, glassLabel: { color: '#c4a9ff', fontSize: 9, letterSpacing: 1.6, fontWeight: '800' }, glassTitle: { color: '#fff', fontWeight: '700', fontSize: 20 }, glassDate: { color: '#d4d8ec', fontSize: 12 }, floatingTag: { position: 'absolute', top: -16, left: -22, backgroundColor: '#fffffff2', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8, boxShadow: '0 8px 30px #111b4030' },
  searchBar: { padding: 12, paddingLeft: 20, borderRadius: 18, backgroundColor: '#fff', borderWidth: 1, borderColor: palette.line, flexDirection: 'row', alignItems: 'center', gap: 10, boxShadow: '0 8px 28px rgba(50,50,100,0.05)', marginTop: -6 }, searchInput: { flex: 1, minWidth: 0, fontSize: 15, color: palette.ink, minHeight: 48 }, sectionHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }, sectionTitle: { color: palette.ink, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 }, smallNote: { color: palette.muted, fontSize: 12, lineHeight: 18 }, categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, categoryTile: { flex: 1, minWidth: 130, padding: 20, borderRadius: 17, borderWidth: 1, gap: 10 }, categoryIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  filters: { borderRadius: 20, padding: 20, borderWidth: 1, borderColor: palette.line, backgroundColor: '#fff', gap: 18 }, filterHeading: { flexDirection: 'row', alignItems: 'center', gap: 9 }, filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 }, filterField: { flex: 1, minWidth: 190, gap: 8 }, label: { color: palette.muted, fontSize: 9, fontWeight: '700', letterSpacing: 1.3 }, filterInput: { flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 12, paddingHorizontal: 12, backgroundColor: '#f6f7fc', minHeight: 48 }, inlineInput: { flex: 1, color: palette.ink, minHeight: 48, fontSize: 14 }, chip: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 9, backgroundColor: '#f2f3f9' },
  eventGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 25 }, card: { borderRadius: 20, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: palette.line, boxShadow: '0 5px 18px rgba(24,35,77,0.03)' }, dateStamp: { position: 'absolute', top: 14, right: 14, backgroundColor: '#fffffff2', padding: 9, borderRadius: 10, minWidth: 48, alignItems: 'center' }, cardContent: { padding: 20, gap: 12 }, cardTitle: { color: palette.ink, fontSize: 19, fontWeight: '700', lineHeight: 26, minHeight: 52 }, cardDescription: { color: palette.muted, fontSize: 13, lineHeight: 21, minHeight: 42 }, meta: { flexDirection: 'row', alignItems: 'center', gap: 7 }, metaText: { color: palette.muted, fontSize: 12 }, cardBottom: { borderTopWidth: 1, borderColor: palette.line, paddingTop: 13, marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, arrowCircle: { backgroundColor: '#eef0ff', padding: 8, borderRadius: 10 }, footer: { borderTopWidth: 1, borderColor: palette.line, paddingTop: 28, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 15 }, modalBackdrop: { flex: 1, backgroundColor: '#0d163eaa', justifyContent: 'center', alignItems: 'center', padding: 20 }, notification: { borderBottomWidth: 1, borderColor: palette.line, paddingVertical: 15, gap: 8 },
});
