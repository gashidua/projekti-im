import { useEffect, useState } from "react";
import { Link, Stack } from "expo-router";
import * as Linking from "expo-linking";
import { SymbolView } from "expo-symbols";
import type { User } from "@supabase/supabase-js";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Action, FadeIn, fontFamily, gradients, Icon, palette, ui } from "@/components/design";
import { supabase, supabaseConfigError } from "@/lib/supabase";

const privacyPolicyUrl = "https://gashidua.github.io/projekti-im/privatesia.html";

export default function Hyrja() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setMessage("Nuk u lexua hyrja. Provo përsëri.");
      setUser(data.session?.user ?? null);
    }).catch(() => { if (active) setMessage("Kontrollo lidhjen me internetin."); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  async function authenticate(register: boolean) {
    if (!supabase || busy) return;
    if (!email.trim() || !password) {
      setMessage("Shkruaj email-in dhe fjalëkalimin.");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const credentials = { email: email.trim(), password };
      const { data, error } = register
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials);
      if (error) {
        setMessage(register
          ? "Regjistrimi nuk u krye. Kontrollo email-in dhe përdor një fjalëkalim të fortë."
          : "Hyrja nuk u krye. Kontrollo email-in, fjalëkalimin dhe konfirmimin e email-it.");
        return;
      }
      setPassword("");
      setShowPassword(false);
      setUser(data.session?.user ?? null);
      if (register && !data.session) setMessage("Kontrollo email-in për konfirmim, pastaj hyr këtu.");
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
      else setUser(null);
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
      setUser(null);
      setEmail("");
      setPassword("");
      setMessage("Llogaria dhe eventet e publikuara nga ajo u fshinë.");
    } catch {
      setMessage("Llogaria nuk u fshi. Kontrollo lidhjen dhe provo përsëri.");
    } finally { setBusy(false); }
  }

  function confirmDeleteAccount() {
    Alert.alert(
      "Fshi llogarinë?",
      "Llogaria jote dhe eventet që ke publikuar do të fshihen. Ky veprim nuk mund të zhbëhet.",
      [
        { text: "Anulo", style: "cancel" },
        { text: "Fshi llogarinë", style: "destructive", onPress: () => void deleteAccount() },
      ],
    );
  }

  return (
    <KeyboardAvoidingView style={ui.page} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ title: "Llogaria ime" }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FadeIn><View style={styles.intro}><Icon name="calendar" color="#B3A66A" size={40} /><Text style={styles.brand}>MitroEvents.</Text><Text style={styles.introText}>Qyteti yt. Përvojat e tua.</Text></View></FadeIn>
        <View style={styles.panel}>
        <Text style={ui.eyebrow}>HAPËSIRA JOTE NË MITROVICË</Text>
        <Text style={styles.title}>{user ? "Mirë se erdhe!" : "Hyr në llogari"}</Text>
        {user ? <>
          <Text style={styles.text}>Ke hyrë me llogarinë:</Text>
          <Text selectable style={styles.email}>{user.email}</Text>
          <Link href="/" style={styles.link}>Shiko eventet →</Link>
          <Action secondary disabled={busy} onPress={() => void signOut()}>{busy ? "Duke pritur…" : "Dil nga llogaria"}</Action>
          <Action secondary disabled={busy} onPress={confirmDeleteAccount}>Fshi llogarinë</Action>
        </> : <>
          <Text style={styles.text}>Përdor email-in tënd për të hyrë ose krijuar llogari.</Text>
          <Text style={styles.fieldLabel}>Email-i</Text>
          <TextInput accessibilityLabel="Email-i" placeholder="ti@shembull.com" placeholderTextColor={palette.muted} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" value={email} onChangeText={setEmail} editable={!busy} style={styles.input} />
          <Text style={styles.fieldLabel}>Fjalëkalimi</Text>
          <View style={styles.passwordField}>
            <TextInput accessibilityLabel="Fjalëkalimi" placeholder="Fjalëkalimi" placeholderTextColor={palette.muted} secureTextEntry={!showPassword} autoCapitalize="none" autoCorrect={false} value={password} onChangeText={setPassword} editable={!busy} style={styles.passwordInput} />
            <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? 'Fshih fjalëkalimin' : 'Shfaq fjalëkalimin'} accessibilityState={{ selected: showPassword }} onPress={() => setShowPassword(value => !value)} style={styles.passwordToggle}>
              <SymbolView name={{ ios: showPassword ? 'eye.slash' : 'eye', android: showPassword ? 'visibility_off' : 'visibility', web: showPassword ? 'visibility_off' : 'visibility' }} tintColor={palette.muted} size={22} />
            </Pressable>
          </View>
          <Action icon="arrow" disabled={busy || !supabase} onPress={() => void authenticate(false)}>{busy ? "Duke pritur…" : "Hyr"}</Action>
          <Action secondary icon="user" disabled={busy || !supabase} onPress={() => void authenticate(true)}>Krijo llogari</Action>
        </>}
        <Action secondary onPress={() => void Linking.openURL(privacyPolicyUrl)}>Politika e privatësisë</Action>
        {supabaseConfigError || message ? <Text accessibilityLiveRegion="polite" style={styles.text}>{supabaseConfigError || message}</Text> : null}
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
  fieldLabel: { color: palette.ink, fontFamily, fontSize: 13, fontWeight: '600', marginBottom: -10 },
  title: { fontFamily, fontSize: 28, fontWeight: "700", color: "#F5F5F0" },
  text: { fontFamily, fontSize: 16, color: "#A6AA9D", lineHeight: 24 },
  email: { fontFamily, fontSize: 20, fontWeight: "600", color: "#F5F5F0" },
  input: { ...ui.input },
  passwordField: { ...ui.input, flexDirection: 'row', alignItems: 'center', paddingVertical: 0, paddingRight: 4 },
  passwordInput: { flex: 1, minWidth: 0, color: palette.ink, fontFamily, fontSize: 15, paddingVertical: 12 },
  passwordToggle: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  link: { color: "#8FA653", fontFamily, fontSize: 17, paddingVertical: 12 },
});
