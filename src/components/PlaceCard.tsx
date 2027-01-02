import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { LocalizedText as Text, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { palette, ui } from '@/components/design';
import { useLanguage } from '@/lib/language';
import { placePhotoUrl } from '@/lib/places';
import { PlaceLocationLink } from '@/components/PlaceLocationLink';
import type { Place } from '@/types/place';

export function PlaceCard({ place, onPress }: { place: Place; onPress: () => void }) {
  const { language } = useLanguage();
  return <View style={styles.card}>
    <Pressable accessibilityRole="link" onPress={onPress}>
      <Image source={{ uri: placePhotoUrl(place.photo_paths[0]) }} contentFit="cover" style={styles.image} />
      <View style={styles.copy}>
      <Text raw style={styles.title}>{language === 'sq' ? place.name_sq : place.name_en}</Text>
      <Text raw numberOfLines={3} style={ui.body}>{language === 'sq' ? place.description_sq : place.description_en}</Text>
      <Text style={styles.location}>Shiko vendin →</Text>
      </View>
    </Pressable>
    <View style={styles.locationWrap}><PlaceLocationLink place={place} /></View>
  </View>;
}

const styles = StyleSheet.create({
  card: { flex: 1, minWidth: 0, borderRadius: 20, overflow: 'hidden', backgroundColor: palette.white, borderWidth: 1, borderColor: palette.line },
  image: { height: 190, width: '100%', backgroundColor: palette.lavender },
  copy: { padding: 18, gap: 10 },
  title: { color: palette.ink, fontSize: 21, fontWeight: '700' },
  location: { color: palette.blue, fontWeight: '600' },
  locationWrap: { paddingHorizontal: 18, paddingBottom: 14 },
});
