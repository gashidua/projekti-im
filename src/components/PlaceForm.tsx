import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LocalizedText as Text, LocalizedTextInput as TextInput, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { Action, palette, ui } from '@/components/design';
import { SmartLocationPicker } from '@/components/SmartLocationPicker';
import type { SmartLocation } from '@/lib/locations';
import { useLanguage } from '@/lib/language';
import { placePhotoUrl, savePlace } from '@/lib/places';
import type { Place, PlacePhoto } from '@/types/place';

export function PlaceForm({ place, onSaved }: { place?: Place; onSaved: () => void }) {
  const { t } = useLanguage();
  const [nameSq, setNameSq] = useState(place?.name_sq ?? '');
  const [nameEn, setNameEn] = useState(place?.name_en ?? '');
  const [descriptionSq, setDescriptionSq] = useState(place?.description_sq ?? '');
  const [descriptionEn, setDescriptionEn] = useState(place?.description_en ?? '');
  const [label, setLabel] = useState(place?.location_label ?? '');
  const [location, setLocation] = useState<SmartLocation | null>(place ? {
    label: place.location_label, latitude: place.latitude, longitude: place.longitude,
  } : null);
  const [photos, setPhotos] = useState<PlacePhoto[]>(() => (place?.photo_paths ?? []).map(path => ({ kind: 'stored', path })));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function addPhoto() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { setMessage('Lejo qasjen në galeri për të shtuar foto.'); return; }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], quality: 0.7, base64: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset?.base64 || asset.base64.length > 6_900_000) {
        setMessage('Fotoja është shumë e madhe. Zgjidh një foto më të vogël.'); return;
      }
      // ImagePicker's base64 result contains JPEG data.
      setPhotos(current => [...current, { kind: 'new', base64: asset.base64!, mimeType: 'image/jpeg' }]);
      setMessage('');
    } catch { setMessage('Galeria nuk u hap. Provo përsëri.'); }
  }

  async function submit() {
    if (!nameSq.trim() || !nameEn.trim() || !descriptionSq.trim() || !descriptionEn.trim() ||
      !location || location.label !== label.trim() || !photos.length) {
      setMessage('Plotëso emrat dhe përshkrimet në të dyja gjuhët, zgjidh lokacionin dhe shto të paktën një foto.');
      return;
    }
    setBusy(true); setMessage('');
    try {
      const result = await savePlace({
        name_sq: nameSq.trim(), name_en: nameEn.trim(),
        description_sq: descriptionSq.trim(), description_en: descriptionEn.trim(),
        location_label: location.label, latitude: location.latitude, longitude: location.longitude,
      }, photos, place);
      if (result.cleanupFailed) Alert.alert(t('Vendi u ruajt.'), t('Disa foto të vjetra nuk u pastruan nga Storage.'));
      onSaved();
    } catch { setMessage('Vendi nuk u ruajt. Kontrollo lidhjen dhe provo përsëri.'); }
    finally { setBusy(false); }
  }

  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.screen}>
    <Text style={ui.title}>{place ? 'Ndrysho vendin' : 'Shto vend'}</Text>
    <TextInput style={ui.input} placeholder="Emri në shqip" value={nameSq} onChangeText={setNameSq} maxLength={120} />
    <TextInput style={ui.input} placeholder="Emri në anglisht" value={nameEn} onChangeText={setNameEn} maxLength={120} />
    <TextInput style={[ui.input, styles.multiline]} multiline placeholder="Përshkrimi në shqip" value={descriptionSq} onChangeText={setDescriptionSq} maxLength={1200} />
    <TextInput style={[ui.input, styles.multiline]} multiline placeholder="Përshkrimi në anglisht" value={descriptionEn} onChangeText={setDescriptionEn} maxLength={1200} />
    <SmartLocationPicker label="Lokacioni" accessibilityLabel="Lokacioni i vendit" value={label}
      onChangeText={setLabel} onLocationSelected={setLocation} inlineResults />
    <Text style={ui.body}>Zgjidh një sugjerim për të ruajtur koordinatat në Google Maps.</Text>
    <Text style={ui.title}>Fotot</Text>
    {photos.map((photo, index) => <View key={photo.kind === 'stored' ? photo.path : `new-${index}`} style={styles.photo}>
      <Image source={{ uri: photo.kind === 'stored' ? placePhotoUrl(photo.path) : `data:${photo.mimeType};base64,${photo.base64}` }} contentFit="cover" style={styles.preview} />
      <Pressable accessibilityRole="button" onPress={() => setPhotos(current => current.filter((_, i) => i !== index))}>
        <Text style={styles.remove}>Hiq foton</Text>
      </Pressable>
    </View>)}
    {photos.length < 5 && <Action secondary icon="plus" disabled={busy} onPress={() => void addPhoto()}>Shto foto</Action>}
    {message && <Text accessibilityLiveRegion="polite" style={ui.body}>{message}</Text>}
    <Action disabled={busy} onPress={() => void submit()}>{busy ? 'Duke ruajtur…' : 'Ruaj vendin'}</Action>
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 20, paddingBottom: 48, gap: 14 },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  photo: { gap: 8 }, preview: { height: 180, borderRadius: 14, backgroundColor: palette.lavender },
  remove: { color: palette.pink, fontWeight: '700' },
});
