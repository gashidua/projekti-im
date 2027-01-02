import { useState } from 'react';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { LocalizedText as Text } from '@/components/LocalizedUI';
import { EmailField, PasswordField } from '@/components/AccountFields';
import { AdminOnly } from '@/components/AdminOnly';
import { Action, ui } from '@/components/design';
import { useAccount } from '@/lib/account';
import { isAccountEmail, newPasswordIssue } from '@/lib/account-credentials';
import { supabase } from '@/lib/supabase';

const creationErrors: Partial<Record<number, string>> = {
  400: 'Kontrollo email-in dhe shkruaj një fjalëkalim të vlefshëm.',
  401: 'Hyr përsëri me llogarinë e administratorit.',
  403: 'Vetëm administratorët mund të shtojnë klientë.',
  404: 'Shërbimi për shtimin e klientëve nuk është aktiv në Supabase.',
  409: 'Ekziston një llogari me këtë email.',
  429: 'Prit pak dhe provo përsëri.',
};

const creationFailed = 'Llogaria nuk u krijua. Kontrollo lidhjen dhe provo përsëri.';

export default function ShtoKlient() {
  const { user } = useAccount();
  return <AdminOnly><ClientForm key={user?.id} /></AdminOnly>;
}

function ClientForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [createdEmail, setCreatedEmail] = useState('');
  const [busy, setBusy] = useState(false);

  async function createAccount() {
    if (!supabase || busy) return;
    const address = email.trim().toLowerCase();
    if (!isAccountEmail(address)) { setMessage('Shkruaj një adresë të vlefshme email-i.'); return; }
    const issue = newPasswordIssue(password, confirmation);
    if (issue) { setMessage(issue); return; }

    setBusy(true);
    setMessage('');
    try {
      const { data, error } = await supabase.functions.invoke<{ created: boolean }>('create-client', { body: { email: address, password } });
      if (error || !data?.created) {
        setMessage(error instanceof FunctionsHttpError ? creationErrors[error.context.status] ?? creationFailed : creationFailed);
        return;
      }
      setCreatedEmail(address);
      setEmail('');
      setPassword('');
      setConfirmation('');
    } catch {
      setMessage(creationFailed);
    } finally { setBusy(false); }
  }

  return <KeyboardAvoidingView style={ui.page} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <Text style={ui.title}>Shto klient</Text>
      <View style={[ui.panel, styles.panel]}>
        {createdEmail ? <>
          <Text accessibilityLiveRegion="polite" style={ui.body}>Llogaria u krijua. Klienti mund të hyjë me email-in dhe fjalëkalimin e përkohshëm.</Text>
          <Text selectable style={ui.body}>{createdEmail}</Text>
          <Action icon="plus" onPress={() => setCreatedEmail('')}>Shto klient tjetër</Action>
        </> : <>
          <Text style={ui.body}>Shkruaj email-in e klientit dhe cakto një fjalëkalim të përkohshëm me të paktën 8 karaktere.</Text>
          <EmailField value={email} onChangeText={setEmail} disabled={busy} autoComplete="off" />
          <PasswordField label="Fjalëkalimi i përkohshëm" value={password} onChangeText={setPassword} disabled={busy} autoComplete="off" />
          <PasswordField label="Konfirmo fjalëkalimin" value={confirmation} onChangeText={setConfirmation} disabled={busy} autoComplete="off" onSubmitEditing={() => void createAccount()} />
          {message ? <Text accessibilityLiveRegion="polite" style={ui.body}>{message}</Text> : null}
          <Action icon="plus" disabled={busy} onPress={() => void createAccount()}>{busy ? 'Duke krijuar…' : 'Krijo klientin'}</Action>
        </>}
      </View>
    </ScrollView>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, width: '100%', maxWidth: 660, alignSelf: 'center', padding: 22, paddingBottom: 48, gap: 20 },
  panel: { gap: 16 },
});
