import { useState } from 'react';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { StyleSheet, View } from 'react-native';
import { LocalizedText as Text, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { categoryPhotos } from '@/data/category-photos';
import { fontFamily, palette } from '@/components/design';
import type { EventCategory } from '@/types/event';

// Keep the database payload small when storing a photo with an event.
const maxPhotoLength = 1_400_000;

export function EventPhotoField({ category, photo, onChange }: {
  category: EventCategory;
  photo: string | null;
  onChange: (photo: string | null) => void;
}) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function choosePhoto() {
    setBusy(true);
    setMessage('');
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        onChange(null);
        setMessage('Qasja në galeri u refuzua. U mbajt fotoja e kategorisë.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.6,
        base64: true,
      });
      if (result.canceled || !result.assets[0]?.base64) {
        onChange(null);
        return;
      }
      const encoded = result.assets[0].base64;
      if (encoded.length > maxPhotoLength) {
        onChange(null);
        setMessage('Fotoja është shumë e madhe. Zgjidh një foto më të vogël.');
        return;
      }
      onChange(`data:image/jpeg;base64,${encoded}`);
    } catch {
      onChange(null);
      setMessage('Galeria nuk u hap. U mbajt fotoja e kategorisë.');
    } finally {
      setBusy(false);
    }
  }

  return <View style={styles.field}>
    <Text style={styles.label}>Fotoja e eventit</Text>
    <Image accessibilityLabel="Parapamja e fotos së eventit" source={photo ? { uri: photo } : categoryPhotos[category]} contentFit="cover" style={styles.preview} />
    <Pressable accessibilityRole="button" disabled={busy} onPress={() => void choosePhoto()} style={styles.button}>
      <Text style={styles.buttonText}>{busy ? 'Duke hapur galerinë…' : 'Ndrysho foton'}</Text>
    </Pressable>
    {photo ? <Pressable accessibilityRole="button" onPress={() => { onChange(null); setMessage(''); }}><Text style={styles.buttonText}>Përdor foton e kategorisë</Text></Pressable> : null}
    {message ? <Text accessibilityLiveRegion="polite" style={styles.hint}>{message}</Text> : null}
  </View>;
}

const styles = StyleSheet.create({
  field: { gap: 10 },
  label: { color: palette.ink, fontFamily, fontSize: 13, fontWeight: '700' },
  preview: { width: '100%', height: 180, borderRadius: 12, backgroundColor: '#111610' },
  button: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 12, borderWidth: 1, borderColor: '#687D36', backgroundColor: '#232A1B' },
  buttonText: { color: '#B3A66A', fontFamily, fontWeight: '700' },
  hint: { color: palette.muted, fontFamily, fontSize: 13 },
});
