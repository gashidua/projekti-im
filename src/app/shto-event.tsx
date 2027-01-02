import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { LocalizedText as Text } from '@/components/LocalizedUI';
import { router, useLocalSearchParams } from 'expo-router';
import type { Event } from '@/types/event';
import { EventForm } from '@/components/EventForm';
import { AdminOnly } from '@/components/AdminOnly';
import { Action, palette, ui } from '@/components/design';
import { useAccount } from '@/lib/account';
import { supabase, supabaseConfigError } from '@/lib/supabase';

export default function ShtoEvent() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAccount();
  return <AdminOnly><EventEditor key={`${user?.id}/${id ?? ''}`} id={id} /></AdminOnly>;
}

function EventEditor({ id }: { id?: string }) {
  const [event, setEvent] = useState<Event | undefined>();
  const [loading, setLoading] = useState(Boolean(id));
  const [message, setMessage] = useState('');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const formTop = useRef(0);
  const fieldTop = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealField = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (fieldTop.current !== null) scroll.current?.scrollTo({ y: Math.max(0, formTop.current + fieldTop.current - 16), animated: true });
    }, 150);
  };
  useEffect(() => {
    const keyboard = Keyboard.addListener('keyboardDidShow', revealField);
    return () => { keyboard.remove(); if (timer.current) clearTimeout(timer.current); };
  }, []);
  useEffect(() => {
    let active = true;
    if (!id) return;
    void (async () => {
      if (!supabase) { setMessage(supabaseConfigError ?? 'Supabase nuk është konfiguruar.'); setLoading(false); return; }
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) { setMessage('Hyr në llogari për të ndryshuar eventin.'); setLoading(false); return; }
      const { data, error } = await supabase.from('eventet').select('*').eq('id', Number(id)).eq('pronari_id', auth.user.id).maybeSingle();
      if (!active) return;
      if (error || !data) setMessage('Ky event nuk gjendet ose nuk i përket llogarisë tënde.');
      else setEvent(data as Event);
      setLoading(false);
    })();
    return () => { active = false; };
  }, [id]);
  return <KeyboardAvoidingView style={ui.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="none" contentContainerStyle={{ flexGrow: 1, width: '100%', maxWidth: 850, alignSelf: 'center', padding: 16, gap: 14, paddingBottom: 48 }}>
    <Text style={ui.eyebrow}>{id ? 'PËRDITËSO PUBLIKIMIN' : 'NDAJE ME QYTETIN'}</Text>
    <Text style={ui.title}>{id ? 'Ndrysho eventin' : 'Shto event'}</Text>
    {loading ? <ActivityIndicator color={palette.blue} /> : message ? <View style={[ui.panel, { gap: 14 }]}><Text style={ui.body}>{message}</Text><Action onPress={() => router.push('/hyrja')}>Hyr në llogari</Action></View> : <View onLayout={e => { formTop.current = e.nativeEvent.layout.y; }}><EventForm event={event} onFieldFocus={y => { fieldTop.current = y; revealField(); }} onSaved={() => { if (id) router.replace('/eventet-e-mia' as never); }} /></View>}
  </ScrollView></KeyboardAvoidingView>;
}
