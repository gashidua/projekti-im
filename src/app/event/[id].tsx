import { useCallback, useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { LocalizedText as Text, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { Badge, EventArtwork, FadeIn, fontFamily, Icon, palette, ui } from "@/components/design";
import { supabase, supabaseConfigError } from "@/lib/supabase";
import { cacheEvent, readCachedEvent } from "@/lib/event-storage";
import type { Event } from "@/types/event";
import { FavoriteButton } from "@/components/FavoriteButton";
import { useFavorites } from "@/lib/favorites";
import { useLanguage } from "@/lib/language";
import { eventText } from "@/lib/event-text";

export default function EventDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [archived, setArchived] = useState(false);
  const { ids, ready } = useFavorites();
  const { language } = useLanguage();

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError(null);
    setOffline(false);
    setArchived(false);
    let cached: Event | null = null;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      try { cached = await readCachedEvent(Number(id)); } catch { /* Continue online. */ }
      if (cached) { setEvent(cached); setLoading(false); }
      if (!supabase) throw new Error(supabaseConfigError ?? 'Supabase nuk është konfiguruar.');
      const { data, error: queryError } = await supabase.from('eventet').select('*').eq('id', Number(id)).abortSignal(controller.signal).maybeSingle();
      if (queryError) throw queryError;
      if (!data) {
        if (cached && ids.includes(Number(id))) {
          setEvent(cached);
          setArchived(true);
        } else {
          setError("Ky event nuk u gjet.");
          setEvent(null);
        }
      } else {
        setEvent(data as Event);
        try { await cacheEvent(data as Event); } catch { /* Details remain available in this session. */ }
      }
    } catch (queryError) {
      if (cached) { setOffline(true); return; }
      setError(
        queryError instanceof Error
          ? `Gabim gjatë leximit: ${queryError.message}`
          : "Ndodhi një gabim gjatë leximit të eventit.",
      );
      setEvent(null);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }, [id, ids]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => void loadEvent(), 0);
    return () => clearTimeout(timer);
  }, [loadEvent, ready]);

  return (
    <ScrollView style={ui.page} contentContainerStyle={styles.screen}>
      <Pressable accessibilityRole="button" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={styles.back}>
        <Text style={styles.backText}>‹ Kthehu te eventet</Text>
      </Pressable>
      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator size="large" color="#8FA653" />
          <Text style={styles.body}>Duke ngarkuar detajet…</Text>
        </View>
      ) : error ? (
        <View style={styles.state}>
          <Text style={styles.title}>Detajet nuk u hapën</Text>
          <Text selectable style={styles.body}>{error}</Text>
          <Pressable accessibilityRole="button" onPress={() => void loadEvent()} style={styles.retry}>
            <Text style={styles.retryText}>Provo përsëri</Text>
          </Pressable>
        </View>
      ) : event ? (
        <FadeIn><View style={styles.art}><EventArtwork event={event} hero /></View><View style={styles.card}>
          {offline && <Text style={styles.body}>Pa lidhje. Po shfaqen detajet e ruajtura në pajisje.</Text>}
          {archived && <Text style={styles.body}>Ky event nuk gjendet më në listën publike. Po shfaqet kopja e ruajtur.</Text>}
          {event.status ? <Text style={[styles.status, event.status === "Po luhet tani" && styles.liveStatus]}>{event.status}</Text> : null}
          <Badge category={event.kategoria} />
          <Text raw style={styles.title}>{eventText(event, language).title}</Text>
          <FavoriteButton event={event} />
          <View style={styles.detailRow}>
            <View style={styles.detailHeading}><Icon name="calendar" color={palette.violet} /><Text style={styles.label}>Data</Text></View>
            <Text style={styles.body}>
              {new Date(`${event.data}T00:00:00`).toLocaleDateString(language === "sq" ? "sq-XK" : "en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <View style={styles.detailHeading}><Icon name="clock" color={palette.violet} /><Text style={styles.label}>Ora</Text></View>
            <Text style={styles.body}>{event.ora.slice(0, 5)}</Text>
          </View>
          {event.data_perfundimit && event.ora_perfundimit ? <View style={styles.detailRow}>
            <View style={styles.detailHeading}><Icon name="clock" color={palette.violet} /><Text style={styles.label}>Përfundon</Text></View>
            <Text style={styles.body}>{event.data_perfundimit} · {event.ora_perfundimit.slice(0, 5)}</Text>
          </View> : null}
          <View style={styles.detailRow}>
            <View style={styles.detailHeading}><Icon name="pin" color={palette.violet} /><Text style={styles.label}>Vendi</Text></View>
            <Text style={styles.body}>{event.vendi}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Përshkrimi</Text>
            <Text raw style={styles.body}>{eventText(event, language).description}</Text>
            {eventText(event, language).missingDescription && <Text style={styles.body}>Përshkrimi në anglisht nuk është ende i disponueshëm.</Text>}
          </View>
        </View></FadeIn>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, gap: 16, padding: 22, width: '100%', maxWidth: 900, alignSelf: 'center', paddingBottom: 48 },
  art: { borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  detailHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  back: { alignSelf: "flex-start", paddingVertical: 8 },
  backText: { color: "#8FA653", fontFamily, fontSize: 15, fontWeight: "700" },
  state: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 20 },
  card: { gap: 24, padding: 26, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, backgroundColor: "#191F16", borderWidth: 1, borderColor: "#343D2C", boxShadow: "0 10px 30px rgba(9,11,9,0.36)" },
  category: { color: "#B3A66A", fontFamily, fontSize: 14, fontWeight: "700" },
  status: { alignSelf: "flex-start", borderRadius: 16, paddingHorizontal: 11, paddingVertical: 5, backgroundColor: "#252D1D", color: "#8FA653", fontFamily, fontSize: 13, fontWeight: "700" },
  liveStatus: { backgroundColor: "#2B2A1F", color: "#B3A66A" },
  title: { color: palette.ink, fontFamily, fontSize: 32, fontWeight: "800", letterSpacing: -0.8 },
  detailRow: { gap: 5 },
  label: { color: "#A6AA9D", fontFamily, fontSize: 13, fontWeight: "700" },
  body: { color: "#F5F5F0", fontFamily, fontSize: 16, lineHeight: 24 },
  retry: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 10, backgroundColor: "#687D36" },
  retryText: { color: "#F5F5F0", fontFamily, fontSize: 14, fontWeight: "700" },
});
