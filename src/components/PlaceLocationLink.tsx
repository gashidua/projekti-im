import { Alert, Linking, StyleSheet } from 'react-native';
import { LocalizedText as Text, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { palette } from '@/components/design';
import { useLanguage } from '@/lib/language';
import { placeMapsUrl } from '@/lib/place-links';
import type { Place } from '@/types/place';

export function PlaceLocationLink({ place }: { place: Place }) {
  const { t } = useLanguage();
  async function open() {
    try { await Linking.openURL(placeMapsUrl(place)); }
    catch { Alert.alert(t('Google Maps nuk u hap. Provo përsëri.')); }
  }
  return <Pressable accessibilityRole="link" onPress={() => void open()} style={styles.link}>
    <Text raw style={styles.text}>{place.location_label}</Text>
  </Pressable>;
}
const styles = StyleSheet.create({
  link: { alignSelf: 'flex-start', paddingVertical: 6 },
  text: { color: palette.blue, fontSize: 16, textDecorationLine: 'underline' },
});
