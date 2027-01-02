import { useState } from "react";
import { Link, Stack } from "expo-router";
import * as Linking from "expo-linking";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { LocalizedText as Text } from '@/components/LocalizedUI';
import { EmailField, PasswordField } from "@/components/AccountFields";
import { Action, FadeIn, fontFamily, gradients, Icon, palette, ui } from "@/components/design";
import { useAccount } from "@/lib/account";
import { isAccountEmail, newPasswordIssue } from "@/lib/account-credentials";
import { supabase, supabaseConfigError } from "@/lib/supabase";
import { useLanguage } from "@/lib/language";

const privacyPolicyUrl = "https://gashidua.github.io/projekti-im/privatesia.html";

export default function Hyrja() {
  const { t } = useLanguage();
  const { user, loading } = useAccount();
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function switchForm() {
    setRegistering(!registering);
    setPassword("");
    setConfirmation("");
    setMessage(null);
  }

  async function authenticate() {
    if (!supabase || busy) return;
    const address = email.trim();
    if (!isAccountEmail(address)) {
      setMessage("Shkruaj një adresë të vlefshme email-i.");
      return;
    }
    const passwordIssue = registering ? newPasswordIssue(password, confirmation) : !password && "Shkruaj fjalëkalimin.";
    if (passwordIssue) {
      setMessage(passwordIssue);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const credentials = { email: address, password };
      const { data, error } = registering
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials);
      if (error) {
        if (error.code === "email_not_confirmed") setMessage("Konfirmo email-in, pastaj provo të hysh përsëri.");
        else if (error.code === "over_email_send_rate_limit" || error.status === 429) setMessage("Prit pak dhe provo përsëri.");
        else setMessage(registering
          ? "Regjistrimi nuk u krye. Kontrollo adresën e email-it dhe përdor një fjalëkalim të fortë."
          : "Hyrja nuk u krye. Kontrollo email-in dhe fjalëkalimin.");
        return;
      }
      setPassword("");
      setConfirmation("");
      setRegistering(false);
      if (registering && !data.session) setMessage("Kontrollo email-in për linkun e konfirmimit. Pasi ta hapësh, kthehu këtu dhe hyr.");
    } catch {
      setMessage("Lidhja dështoi. Kontrollo internetin dhe provo përsëri.");
    } finally { setBusy(false); }
  }

  async function signOut() {
    if (!supabase || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setMessage("Dalja nuk u krye. Provo përsëri.");
    } catch { setMessage("Kontrollo lidhjen me internetin."); }
    finally { setBusy(false); }
  }

  async function deleteAccount() {
    if (!supabase || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const { error } = await supabase.functions.invoke("delete-account", { body: {} });
      if (error) {
        setMessage("Llogaria nuk u fshi. Kontrollo lidhjen dhe provo përsëri.");
        return;
      }

      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
      setEmail("");
      setPassword("");
      setMessage("Llogaria dhe eventet e publikuara nga ajo u fshinë.");
    } catch {
      setMessage("Llogaria nuk u fshi. Kontrollo lidhjen dhe provo përsëri.");
    } finally { setBusy(false); }
  }

  function confirmDeleteAccount() {
    Alert.alert(
      t("Fshi llogarinë?"),
      t("Llogaria jote dhe eventet që ke publikuar do të fshihen. Ky veprim nuk mund të zhbëhet."),
      [
        { text: t("Anulo"), style: "cancel" },
        { text: t("Fshi llogarinë"), style: "destructive", onPress: () => void deleteAccount() },
      ],
    );
  }

  return (
    <KeyboardAvoidingView style={ui.page} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ title: t("Llogaria ime") }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FadeIn><View style={styles.intro}><Icon name="calendar" color="#B3A66A" size={40} /><Text style={styles.brand}>MitroEvents.</Text><Text style={styles.introText}>Qyteti yt. Përvojat e tua.</Text></View></FadeIn>
        <View style={styles.panel}>
        <Text style={ui.eyebrow}>HAPËSIRA JOTE NË MITROVICË</Text>
        <Text style={styles.title}>{user ? "Mirë se erdhe!" : registering ? "Krijo llogari" : "Hyr në llogari"}</Text>
        {loading ? <ActivityIndicator color={palette.blue} /> : user ? <>
          <Text style={styles.text}>Ke hyrë me llogarinë:</Text>
          <Text selectable style={styles.email}>{user.email}</Text>
          <Link href="/eventet" style={styles.link}>{t("Shiko eventet →")}</Link>
          <Action secondary disabled={busy} onPress={() => void signOut()}>{busy ? "Duke pritur…" : "Dil nga llogaria"}</Action>
          <Action secondary disabled={busy} onPress={confirmDeleteAccount}>Fshi llogarinë</Action>
        </> : <>
          <Text style={styles.text}>{registering ? "Regjistrohu me email për të hapur llogarinë tënde të klientit." : "Përdor email-in dhe fjalëkalimin e llogarisë tënde."}</Text>
          <EmailField value={email} onChangeText={setEmail} disabled={busy} />
          <PasswordField key={registering ? "new" : "current"} label="Fjalëkalimi" value={password} onChangeText={setPassword} disabled={busy} autoComplete={registering ? "new-password" : "current-password"} onSubmitEditing={registering ? undefined : () => void authenticate()} />
          {registering && <PasswordField label="Konfirmo fjalëkalimin" value={confirmation} onChangeText={setConfirmation} disabled={busy} autoComplete="new-password" onSubmitEditing={() => void authenticate()} />}
          {message && <Text accessibilityLiveRegion="polite" style={styles.text}>{message}</Text>}
          <Action icon="arrow" disabled={busy || !supabase} onPress={() => void authenticate()}>{busy ? "Duke pritur…" : registering ? "Regjistrohu" : "Hyr"}</Action>
          <Action secondary icon="user" disabled={busy} onPress={switchForm}>{registering ? "Kam tashmë llogari" : "Krijo llogari"}</Action>
        </>}
        <Action secondary onPress={() => void Linking.openURL(privacyPolicyUrl)}>Politika e privatësisë</Action>
        {supabaseConfigError || (user && message) ? <Text accessibilityLiveRegion="polite" style={styles.text}>{supabaseConfigError || message}</Text> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: 22, paddingBottom: 48, width: '100%', maxWidth: 600, alignSelf: 'center' },
  intro: { padding: 32, gap: 15, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: palette.navy, backgroundImage: gradients.navy },
  brand: { fontFamily, fontSize: 32, color: '#F5F5F0', fontWeight: '800', letterSpacing: -1 },
  introText: { color: '#A6AA9D', fontFamily, fontSize: 16 },
  panel: { backgroundColor: '#191F16', padding: 26, gap: 18, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, borderWidth: 1, borderColor: '#343D2C', boxShadow: '0 10px 30px rgba(9,11,9,0.36)' },
  title: { fontFamily, fontSize: 28, fontWeight: "700", color: "#F5F5F0" },
  text: { fontFamily, fontSize: 16, color: "#A6AA9D", lineHeight: 24 },
  email: { fontFamily, fontSize: 20, fontWeight: "600", color: "#F5F5F0" },
  link: { color: "#8FA653", fontFamily, fontSize: 17, paddingVertical: 12 },
});
