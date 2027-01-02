import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LocalizedText as Text, LocalizedTextInput as TextInput, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { router, useFocusEffect } from 'expo-router';
import { Badge, EventArtwork, fontFamily, palette, ui } from '@/components/design';
import { SmartLocationPicker } from '@/components/SmartLocationPicker';
import { eventCategories, type Event, type EventCategory } from '@/types/event';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import { useActiveEvents } from '@/lib/use-active-events';
import { useFavorites } from '@/lib/favorites';
import { useLanguage } from '@/lib/language';
import { eventText } from '@/lib/event-text';
import { FavoriteButton } from '@/components/FavoriteButton';

export function EventListScreen({ mine = false, saved = false }: { mine?: boolean; saved?: boolean }) {
  const { language, t } = useLanguage();
  const publicEvents = useActiveEvents(!mine && !saved);
  const refreshPublic = publicEvents.refresh;
  const favorites = useFavorites();
  const [myEvents, setEvents] = useState<Event[]>([]), [search, setSearch] = useState(''), [locationQuery, setLocationQuery] = useState(''), [location, setLocation] = useState(''), [category, setCategory] = useState<EventCategory | null>(null);
  const [myLoading, setLoading] = useState(true), [myError, setError] = useState(''), [userId, setUserId] = useState<string | null>(null);
  const events = saved ? favorites.events : mine ? myEvents : publicEvents.events;
  const loading = saved ? !favorites.ready : mine ? myLoading : publicEvents.loading;
  const error = saved ? null : mine ? myError : publicEvents.error;
  const { width } = useWindowDimensions();
  const columns = width > 1000 ? 3 : width > 680 ? 2 : 1;
  const load = useCallback(async () => {
    if (!mine) { if (!saved) await refreshPublic(); return; }
    if (!supabase) { setError(supabaseConfigError ?? 'Supabase nuk është konfiguruar.'); setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const { data: auth } = await supabase.auth.getUser();
      setUserId(auth.user?.id ?? null);
      if (mine && !auth.user) { setEvents([]); setLoading(false); return; }
      if (mine) {
        const { data, error: queryError } = await supabase.from('eventet').select('*').eq('pronari_id', auth.user!.id).order('data', { ascending: true });
        if (queryError) throw queryError;
        setEvents((data ?? []) as Event[]);
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Nuk u lexuan eventet.'); }
    finally { setLoading(false); }
  }, [mine, saved, refreshPublic]);
  useFocusEffect(useCallback(() => { if (mine) void load(); }, [load, mine]));
  const locationTerm = location.split(',')[0].trim().toLocaleLowerCase('sq');
  const visible = events.filter(e => (!category || e.kategoria === category) && `${e.titulli} ${e.titulli_en ?? ''} ${e.vendi}`.toLocaleLowerCase('sq').includes(search.trim().toLocaleLowerCase('sq')) && (!locationTerm || e.vendi.toLocaleLowerCase('sq').includes(locationTerm)));
  async function removeEvent(event: Event) {
    if (!supabase || !userId) return;
    const { error: deleteError } = await supabase.from('eventet').delete().eq('id', event.id).eq('pronari_id', userId).select('id').single();
    if (deleteError) { setError('Eventi nuk u fshi. Provo përsëri.'); return; }
    setEvents(current => current.filter(item => item.id !== event.id));
  }
  function confirmDelete(event: Event) {
    Alert.alert(t('Fshi eventin?'), t(`“${eventText(event, language).title}” do të hiqet.`), [
      { text: t('Anulo'), style: 'cancel' },
      { text: t('Fshi'), style: 'destructive', onPress: () => void removeEvent(event) },
    ]);
  }
  return <KeyboardAvoidingView style={ui.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="none" contentContainerStyle={styles.screen}>
    <View style={{ gap: 8 }}><Text style={ui.eyebrow}>{mine || saved ? 'HAPËSIRA JOTE' : 'GJITHÇKA QË PO NDODH'}</Text><Text style={ui.title}>{saved ? 'Të preferuarat' : mine ? 'Eventet e mia' : 'Zbulo eventet'}</Text><Text style={ui.body}>{saved ? 'Eventet që ke ruajtur në këtë pajisje.' : mine ? 'Menaxho eventet që ke publikuar.' : 'Kërko sipas emrit ose vendit dhe filtro sipas kategorisë.'}</Text></View>
    {!mine && <TextInput accessibilityLabel="Kërko evente" placeholder="Kërko event ose lokacion…" placeholderTextColor={palette.muted} value={search} onChangeText={setSearch} style={ui.input} />}
    {!mine && <SmartLocationPicker accessibilityLabel="Filtro sipas lokacionit" leadingIcon="pin" onChangeText={setLocationQuery} onLocationSelected={place => setLocation(place?.label ?? '')} placeholder="Zgjidh lokacion në Mitrovicë…" value={locationQuery} />}
    {!mine && <ScrollView horizontal style={{ flexGrow: 0, flexShrink: 0, height: 42 }} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}><Chip label="Të gjitha" selected={!category} onPress={() => setCategory(null)} />{eventCategories.map(c => <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(category === c ? null : c)} />)}</ScrollView>}
    {!mine && !saved && publicEvents.offline && <Text accessibilityLiveRegion="polite" style={ui.body}>Pa lidhje. Po shfaqen eventet e ruajtura në pajisje.</Text>}
    {!mine && !saved && publicEvents.storageWarning && <Text style={ui.body}>Kopja lokale nuk u ruajt. Hapësira e pajisjes mund të jetë plot.</Text>}
    {loading ? <ActivityIndicator color={palette.blue} /> : error ? <View style={[ui.panel, { gap: 14 }]}><Text style={ui.body}>Nuk u ngarkua lista: {error}</Text><Pressable onPress={() => void load()}><Text style={{ color: palette.blue }}>Provo përsëri</Text></Pressable></View> : mine && !userId ? <View style={[ui.panel, { gap: 14 }]}><Text style={ui.body}>Hyr në llogarinë tënde për të parë eventet e publikuara.</Text><Pressable onPress={() => router.push('/hyrja')}><Text style={{ color: palette.blue }}>Hyr në llogari →</Text></Pressable></View> : !visible.length ? <View style={[ui.panel, { gap: 14 }]}><Text style={ui.body}>{saved ? 'Nuk ke ruajtur ende evente të preferuara.' : mine ? 'Nuk ke publikuar ende evente.' : 'Nuk u gjet asnjë event me këto kritere.'}</Text>{mine && <Pressable onPress={() => router.push('/shto-event' as never)}><Text style={{ color: palette.blue }}>Shto eventin e parë →</Text></Pressable>}</View> : <View style={styles.grid}>{visible.map(event => <View key={event.id} style={[styles.card, { width: columns === 3 ? '31.8%' : columns === 2 ? '48.5%' : '100%' }]}><Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/event/[id]', params: { id: String(event.id) } })}><EventArtwork event={event} height={180} /><View style={{ padding: 18, gap: 10 }}><Badge category={event.kategoria} /><Text raw style={styles.title}>{eventText(event, language).title}</Text><Text style={ui.body}>{event.data} · {event.ora.slice(0, 5)}</Text><Text style={ui.body}>{event.vendi}</Text>{mine && <Text style={styles.status}>Publikuar · mund të ndryshohet ose fshihet</Text>}</View></Pressable>{!mine && <View style={{ paddingHorizontal: 18, paddingBottom: 16 }}><FavoriteButton event={event} /></View>}{mine && <View style={styles.actions}><Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/shto-event' as never, params: { id: String(event.id) } as never })}><Text style={styles.actionText}>Ndrysho</Text></Pressable><Pressable accessibilityRole="button" onPress={() => confirmDelete(event)}><Text style={[styles.actionText, { color: '#B3A66A' }]}>Fshi</Text></Pressable></View>}</View>)}</View>}
    </ScrollView>
  </KeyboardAvoidingView>;
}
function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected }}
    onPress={onPress}
    style={[styles.chip, { minHeight: 36, alignItems: 'center', justifyContent: 'center' }, selected && styles.selectedChip]}
  >
    <Text style={{ color: selected ? '#F5F5F0' : '#A6AA9D', fontFamily, fontWeight: '600', textAlign: 'center', includeFontPadding: false }}>{label}</Text>
  </Pressable>;
}
const styles = StyleSheet.create({ screen: { flexGrow: 1, width: '100%', maxWidth: 1244, alignSelf: 'center', padding: 16, gap: 12, paddingBottom: 40 }, chips: { gap: 8 }, chip: { paddingHorizontal: 13, paddingVertical: 6, borderRadius: 22, backgroundColor: '#191F16', borderWidth: 1, borderColor: '#343D2C' }, selectedChip: { backgroundColor: '#687D36', borderColor: '#8FA653' }, grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 18 }, card: { borderRadius: 20, overflow: 'hidden', backgroundColor: '#191F16', borderWidth: 1, borderColor: '#343D2C', boxShadow: '0 10px 28px rgba(9,11,9,0.36)' }, title: { color: palette.ink, fontFamily, fontSize: 20, fontWeight: '700' }, status: { color: '#B3A66A', fontFamily, fontSize: 12, fontWeight: '600' }, actions: { flexDirection: 'row', gap: 20, borderTopWidth: 1, borderColor: palette.line, padding: 15 }, actionText: { color: palette.blue, fontFamily, fontWeight: '700' } });
