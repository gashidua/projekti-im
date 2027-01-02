import { ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AdminOnly } from '@/components/AdminOnly';
import { PlaceForm } from '@/components/PlaceForm';
import { LocalizedText } from '@/components/LocalizedUI';
import { palette, ui } from '@/components/design';
import { usePlace } from '@/lib/use-place';

export default function MenaxhoVend() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <AdminOnly><Editor key={id ?? 'new'} id={id} /></AdminOnly>;
}
function Editor({ id }: { id?: string }) {
  const { place, loading, error } = usePlace(id);
  if (id && loading) return <ActivityIndicator color={palette.blue} />;
  if (id && (error || !place)) return <LocalizedText style={ui.body}>{error || 'Vendi nuk u gjet.'}</LocalizedText>;
  return <PlaceForm place={place ?? undefined} onSaved={() => router.replace('/vendet' as never)} />;
}
