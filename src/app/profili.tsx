import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { LocalizedText as Text } from '@/components/LocalizedUI';
import { router } from 'expo-router';
import type { User } from '@supabase/supabase-js';
import { PasswordField } from '@/components/AccountFields';
import { Action, fontFamily, Icon, palette, ui } from '@/components/design';
import { useAccount } from '@/lib/account';
import { newPasswordIssue } from '@/lib/account-credentials';
import { changeAccountPassword } from '@/lib/change-password';
import { supabase } from '@/lib/supabase';

export default function Profili() {
  const { user, loading, isAdmin } = useAccount();

  return <KeyboardAvoidingView style={ui.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <Text style={ui.title}>Profili</Text>
      {loading ? <ActivityIndicator color={palette.blue} /> : user ? <ProfileAccount key={user.id} user={user} isAdmin={isAdmin} /> : <View style={[ui.panel, styles.panel]}>
        <Text style={ui.body}>Nuk je kyçur në llogari.</Text>
        <Action onPress={() => router.push('/hyrja')}>Hyr ose krijo llogari</Action>
      </View>}
    </ScrollView>
  </KeyboardAvoidingView>;
}

function ProfileAccount({ user, isAdmin }: { user: User; isAdmin: boolean }) {
  const [editing, setEditing] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState<'password' | 'logout' | null>(null);

  function closePasswordForm(status = '') {
    setCurrentPassword('');
    setPassword('');
    setConfirmation('');
    setMessage(status);
    setEditing(false);
  }

  async function savePassword() {
    if (!supabase || busy) return;
    if (!currentPassword) { setMessage('Shkruaj fjalëkalimin aktual.'); return; }
    const issue = newPasswordIssue(password, confirmation);
    if (issue) { setMessage(issue); return; }
    if (currentPassword === password) { setMessage('Zgjidh një fjalëkalim të ndryshëm nga ai aktual.'); return; }

    setBusy('password');
    setMessage('');
    try {
      const errorMessage = await changeAccountPassword(supabase, user.id, currentPassword, password);
      if (errorMessage) setMessage(errorMessage);
      else closePasswordForm('Fjalëkalimi u ndryshua.');
    } catch {
      setMessage('Fjalëkalimi nuk u ndryshua. Kontrollo lidhjen dhe provo përsëri.');
    } finally { setBusy(null); }
  }

  async function signOut() {
    if (!supabase || busy) return;
    setBusy('logout');
    setMessage('');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setMessage('Dalja nuk u krye. Provo përsëri.');
    } catch {
      setMessage('Dalja nuk u krye. Provo përsëri.');
    } finally { setBusy(null); }
  }

  const disabled = busy !== null;

  return <View style={[ui.panel, styles.panel]}>
    <View style={styles.identity}>
      <Icon name="user" size={34} color={palette.pink} />
      <View style={styles.identityText}>
        <Text style={ui.body}>{isAdmin ? 'Administrator' : 'Klient'}</Text>
        {user.email && <Text selectable style={styles.heading}>{user.email}</Text>}
      </View>
    </View>
    {editing ? <View style={styles.passwordForm}>
      <Text style={styles.heading}>Ndrysho fjalëkalimin</Text>
      <PasswordField label="Fjalëkalimi aktual" value={currentPassword} onChangeText={setCurrentPassword} disabled={disabled} autoComplete="current-password" />
      <PasswordField label="Fjalëkalimi i ri" value={password} onChangeText={setPassword} disabled={disabled} autoComplete="new-password" />
      <PasswordField label="Konfirmo fjalëkalimin e ri" value={confirmation} onChangeText={setConfirmation} disabled={disabled} autoComplete="new-password" onSubmitEditing={() => void savePassword()} />
      {message ? <Text accessibilityLiveRegion="polite" style={ui.body}>{message}</Text> : null}
      <Action disabled={disabled} onPress={() => void savePassword()}>{busy === 'password' ? 'Duke ruajtur…' : 'Ruaj fjalëkalimin'}</Action>
      <Action secondary disabled={disabled} onPress={() => closePasswordForm()}>Anulo</Action>
    </View> : <>
      {message ? <Text accessibilityLiveRegion="polite" style={ui.body}>{message}</Text> : null}
      {user.email && <Action secondary disabled={disabled} onPress={() => { setMessage(''); setEditing(true); }}>Ndrysho fjalëkalimin</Action>}
      {isAdmin && <Action secondary disabled={disabled} onPress={() => router.push('/eventet-e-mia' as never)}>Shiko eventet e mia</Action>}
      {isAdmin && <Action secondary icon="plus" disabled={disabled} onPress={() => router.push('/shto-klient' as never)}>Shto klient</Action>}
      <Action secondary disabled={disabled} onPress={() => router.push('/hyrja')}>Cilësimet dhe fshirja e llogarisë</Action>
      <Action disabled={disabled} onPress={() => void signOut()}>{busy === 'logout' ? 'Duke dalë…' : 'Dil nga llogaria'}</Action>
    </>}
  </View>;
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, width: '100%', maxWidth: 760, alignSelf: 'center', padding: 22, paddingBottom: 48, gap: 20 },
  panel: { gap: 14 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 8 },
  identityText: { flex: 1, gap: 3 },
  heading: { color: palette.ink, fontFamily, fontSize: 20, fontWeight: '700' },
  passwordForm: { gap: 14 },
});
