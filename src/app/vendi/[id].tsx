import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { LocalizedText as Text } from '@/components/LocalizedUI';
import { Action, palette, ui } from '@/components/design';
import { PlaceLocationLink } from '@/components/PlaceLocationLink';
import { useAccount } from '@/lib/account';
import { useLanguage } from '@/lib/language';
import { deletePlace, placePhotoUrl } from '@/lib/places';
import { placeMapsUrl } from '@/lib/place-links';
import { usePlace } from '@/lib/use-place';

export default function Vendi() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { place, loading, error } = usePlace(id);
  const { isAdmin } = useAccount();
  const { language, t } = useLanguage();
  const [busy, setBusy] = useState(false);
  function confirmDelete() {
    if (!place) return;
    Alert.alert(t('Fshi vendin?'), t('Vendi dhe fotot e tij do të fshihen.'), [
      { text: t('Anulo'), style: 'cancel' },
      { text: t('Fshi'), style: 'destructive', onPress: () => void (async () => {
        setBusy(true);
        try {
          const cleaned = await deletePlace(place);
          if (!cleaned) Alert.alert(t('Vendi u fshi.'), t('Disa foto të vjetra nuk u pastruan nga Storage.'));
          router.replace('/vendet' as never);
        } catch { Alert.alert(t('Vendi nuk u fshi. Provo përsëri.')); }
        finally { setBusy(false); }
      })() },
    ]);
  }
  async function openMaps() {
    if (!place) return;
    try { await Linking.openURL(placeMapsUrl(place)); }
    catch { Alert.alert(t('Google Maps nuk u hap. Provo përsëri.')); }
  }
  return <ScrollView style={ui.page} contentContainerStyle={styles.screen}>
    <Action secondary onPress={() => router.canGoBack() ? router.back() : router.replace('/vendet' as never)}>Kthehu te vendet</Action>
    {loading ? <ActivityIndicator color={palette.blue} /> : error || !place ? <Text style={ui.body}>{error || 'Vendi nuk u gjet.'}</Text> : <>
      <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.gallery}>
        {place.photo_paths.map(path => <Image key={path} source={{ uri: placePhotoUrl(path) }} contentFit="cover" style={styles.photo} />)}
      </ScrollView>
      <Text raw style={ui.title}>{language === 'sq' ? place.name_sq : place.name_en}</Text>
      <Text raw style={ui.body}>{language === 'sq' ? place.description_sq : place.description_en}</Text>
      <Text style={ui.eyebrow}>Lokacioni</Text>
      <PlaceLocationLink place={place} />
      <Action secondary icon="pin" onPress={() => void openMaps()}>Hap në Google Maps</Action>
      {isAdmin && <View style={styles.admin}>
        <Action secondary disabled={busy} onPress={() => router.push({ pathname: '/menaxho-vend', params: { id: place.id } } as never)}>Ndrysho vendin</Action>
        <Action secondary disabled={busy} onPress={confirmDelete}>Fshi vendin</Action>
      </View>}
    </>}
  </ScrollView>;
}
const styles = StyleSheet.create({
  screen: { width: '100%', maxWidth: 900, alignSelf: 'center', padding: 20, paddingBottom: 48, gap: 16 },
  gallery: { gap: 12 }, photo: { width: 310, height: 220, borderRadius: 18, backgroundColor: palette.lavender },
  admin: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 12 },
});
