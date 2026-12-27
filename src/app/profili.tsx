import { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Action, palette, ui } from '@/components/design';
import { useAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';

export default function Profili() {
  const { user, loading, isAdmin } = useAccount();
  const [message, setMessage] = useState('');
  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setMessage('Dalja nuk u krye. Provo përsëri.');
    else setMessage('Dole nga llogaria.');
  }
  return <ScrollView style={ui.page} contentContainerStyle={{ flexGrow: 1, width: '100%', maxWidth: 760, alignSelf: 'center', padding: 22, gap: 20 }}>
    <Text style={ui.eyebrow}>LLOGARIA JOTE</Text><Text style={ui.title}>Profili</Text>
    {loading ? <ActivityIndicator color={palette.blue} /> : <View style={[ui.panel, { gap: 14 }]}>
      <Text style={ui.body}>{user ? isAdmin ? 'Administrator' : 'Klient' : 'Nuk je kyçur në llogari.'}</Text>
      {user?.email && <Text selectable style={{ ...ui.title, fontSize: 20 }}>{user.email}</Text>}
      {user ? <>{isAdmin && <Action secondary onPress={() => router.push('/eventet-e-mia' as never)}>Shiko eventet e mia</Action>}<Action secondary onPress={() => router.push('/hyrja')}>Cilësimet dhe fshirja e llogarisë</Action><Action onPress={() => void signOut()}>Dil nga llogaria</Action></> : <Action onPress={() => router.push('/hyrja')}>Hyr ose krijo llogari</Action>}
      {message ? <Text accessibilityLiveRegion="polite" style={ui.body}>{message}</Text> : null}
    </View>}
  </ScrollView>;
}
