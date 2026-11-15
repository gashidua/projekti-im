import { useEffect, useState } from "react";
import { Link, Stack } from "expo-router";
import type { User } from "@supabase/supabase-js";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { FadeIn, Icon, palette, ui } from "@/components/design";
import { supabase, supabaseConfigError } from "@/lib/supabase";

export default function Hyrja() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  return (
    <KeyboardAvoidingView style={ui.page} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ title: "Llogaria ime" }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FadeIn><View style={styles.intro}><Icon name="calendar" color="#cab4ff" size={40} /><Text style={styles.brand}>MitroEvents.</Text><Text style={styles.introText}>Qyteti yt. Përvojat e tua.</Text></View></FadeIn>
        <View style={styles.panel}>
        <Text style={ui.eyebrow}>HAPËSIRA JOTE NË MITROVICË</Text>
        <Text style={styles.title}>{user ? "Mirë se erdhe!" : "Hyr në llogari"}</Text>
        {user ? <>
          <Text style={styles.text}>Ke hyrë me llogarinë:</Text>
          <Text selectable style={styles.email}>{user.email}</Text>
          <Link href="/" style={styles.link}>Shiko eventet →</Link>
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => void signOut()} style={styles.button}>
            <Text style={styles.buttonText}>{busy ? "Duke pritur…" : "Dil nga llogaria"}</Text>
          </Pressable>
        </> : <>
          <Text style={styles.text}>Përdor email-in tënd për të hyrë ose krijuar llogari.</Text>
          <Text style={styles.fieldLabel}>Email-i</Text>
          <TextInput accessibilityLabel="Email-i" placeholder="ti@shembull.com" placeholderTextColor={palette.muted} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" value={email} onChangeText={setEmail} editable={!busy} style={styles.input} />
          <Text style={styles.fieldLabel}>Fjalëkalimi</Text>
          <TextInput accessibilityLabel="Fjalëkalimi" placeholder="Fjalëkalimi" secureTextEntry autoCapitalize="none" autoCorrect={false} value={password} onChangeText={setPassword} editable={!busy} style={styles.input} />
          <Pressable accessibilityRole="button" disabled={busy || !supabase} onPress={() => void authenticate(false)} style={styles.button}>
            <Text style={styles.buttonText}>{busy ? "Duke pritur…" : "Hyr"}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={busy || !supabase} onPress={() => void authenticate(true)} style={styles.button}>
            <Text style={styles.buttonText}>Krijo llogari</Text>
          </Pressable>
        </>}
        {supabaseConfigError || message ? <Text accessibilityLiveRegion="polite" style={styles.text}>{supabaseConfigError || message}</Text> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: 22, paddingBottom: 48, width: '100%', maxWidth: 600, alignSelf: 'center' },
  intro: { padding: 32, gap: 15, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#16224d', backgroundImage: 'linear-gradient(125deg, #142148, #503a8e)' },
  brand: { fontSize: 32, color: '#fff', fontWeight: '800', letterSpacing: -1 },
  introText: { color: '#d7cbff', fontSize: 16 },
  panel: { backgroundColor: '#fff', padding: 26, gap: 18, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, borderWidth: 1, borderColor: palette.line },
  fieldLabel: { color: palette.ink, fontSize: 13, fontWeight: '600', marginBottom: -10 },
  title: { fontSize: 28, fontWeight: "700", color: "#0f172a" },
  text: { fontSize: 16, color: "#334155", lineHeight: 24 },
  email: { fontSize: 20, fontWeight: "600", color: "#0f172a" },
  input: { ...ui.input },
  button: { backgroundColor: palette.blue, padding: 16, borderRadius: 12, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700", fontSize: 16 },
  link: { color: "#1d4ed8", fontSize: 17, paddingVertical: 12 },
});
