import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { LocalizedText as Text } from '@/components/LocalizedUI';
import { Action, palette, ui } from '@/components/design';
import { PlaceCard } from '@/components/PlaceCard';
import { useAccount } from '@/lib/account';
import { loadPlaces } from '@/lib/places';
import type { Place } from '@/types/place';

export default function Vendet() {
  const { isAdmin } = useAccount();
  const { width } = useWindowDimensions();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const request = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++request.current;
    setLoading(true); setError('');
    try { const data = await loadPlaces(); if (current === request.current) setPlaces(data); }
    catch { if (current === request.current) setError('Vendet nuk u ngarkuan. Provo përsëri.'); }
    finally { if (current === request.current) setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => {
    void refresh();
    return () => { request.current++; };
  }, [refresh]));
  const columns = width > 1000 ? 3 : width > 680 ? 2 : 1;
  return <ScrollView style={ui.page} contentContainerStyle={styles.screen}>
    <Text style={ui.eyebrow}>ZBULO MITROVICËN</Text>
    <Text style={ui.title}>Vende për t’i vizituar</Text>
    <Text style={ui.body}>Eksploro vendet dhe atraksionet në Mitrovicë.</Text>
    {isAdmin && <Action icon="plus" onPress={() => router.push('/menaxho-vend' as never)}>Shto vend</Action>}
    {loading ? <ActivityIndicator color={palette.blue} /> : error ? <View style={ui.panel}>
      <Text style={ui.body}>{error}</Text><Action secondary onPress={() => void refresh()}>Provo përsëri</Action>
    </View> : !places.length ? <Text style={ui.body}>Nuk ka ende vende për vizitë.</Text> :
      <View style={styles.grid}>{places.map(place => <View key={place.id} style={{ width: columns === 3 ? '31.8%' : columns === 2 ? '48.5%' : '100%' }}>
        <PlaceCard place={place} onPress={() => router.push({ pathname: '/vendi/[id]', params: { id: place.id } } as never)} />
      </View>)}</View>}
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { width: '100%', maxWidth: 1244, alignSelf: 'center', padding: 20, paddingBottom: 48, gap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 16 },
});
