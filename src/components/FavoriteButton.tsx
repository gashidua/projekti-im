import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { LocalizedText as Text, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { fontFamily } from '@/components/design';
import { useFavorites } from '@/lib/favorites';
import type { Event } from '@/types/event';
import { useLanguage } from '@/lib/language';

export function FavoriteButton({ event }: { event: Event }) {
  const { t } = useLanguage();
  const { ids, ready, toggle } = useFavorites();
  const [busy, setBusy] = useState(false);
  const saved = ids.includes(event.id);
  const label = saved ? 'Hiq nga të preferuarat' : 'Ruaj te të preferuarat';
  async function handlePress() {
    setBusy(true);
    try { await toggle(event); }
    catch { Alert.alert(t('Ruajtja dështoi'), t('Kontrollo hapësirën e pajisjes dhe provo përsëri.')); }
    finally { setBusy(false); }
  }
  return <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ selected: saved, disabled: !ready || busy }}
    disabled={!ready || busy}
    onPress={e => { e.stopPropagation(); void handlePress(); }}
    style={[styles.button, saved && styles.saved]}
  ><Text style={styles.text}>{saved ? '♥  E preferuar' : '♡  Ruaj'}</Text></Pressable>;
}

const styles = StyleSheet.create({
  button: { alignSelf: 'flex-start', minHeight: 40, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 12, borderWidth: 1, borderColor: '#4B5930', backgroundColor: '#232A1B' },
  saved: { borderColor: '#8FA653', backgroundColor: '#343F25' },
  text: { color: '#B3A66A', fontFamily, fontWeight: '700', fontSize: 13 },
});
