import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { Event } from '@/types/event';
import { EventForm } from '@/components/EventForm';
import { Action, palette, ui } from '@/components/design';
import { supabase, supabaseConfigError } from '@/lib/supabase';

export default function ShtoEvent() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [event, setEvent] = useState<Event | undefined>();
  const [loading, setLoading] = useState(Boolean(id));
  const [message, setMessage] = useState('');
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
  return <ScrollView style={ui.page} contentContainerStyle={{ flexGrow: 1, width: '100%', maxWidth: 850, alignSelf: 'center', padding: 22, gap: 18, paddingBottom: 48 }}>
    <Text style={ui.eyebrow}>{id ? 'PËRDITËSO PUBLIKIMIN' : 'NDAJE ME QYTETIN'}</Text>
    <Text style={ui.title}>{id ? 'Ndrysho eventin' : 'Shto event'}</Text>
    {loading ? <ActivityIndicator color={palette.blue} /> : message ? <View style={[ui.panel, { gap: 14 }]}><Text style={ui.body}>{message}</Text><Action onPress={() => router.push('/hyrja')}>Hyr në llogari</Action></View> : <EventForm event={event} onSaved={() => { if (id) router.replace('/eventet-e-mia' as never); }} />}
  </ScrollView>;
}
