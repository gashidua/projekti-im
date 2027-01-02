import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { loadPlace } from './places';
import type { Place } from '@/types/place';

export function usePlace(id?: string) {
  const [place, setPlace] = useState<Place | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => {
    if (!id) return;
    let active = true;
    setLoading(true); setError('');
    void loadPlace(id).then(result => {
      if (!active) return;
      setPlace(result);
      if (!result) setError('Vendi nuk u gjet.');
    }).catch(() => { if (active) setError('Vendi nuk u ngarkua. Provo përsëri.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]));
  return { place, loading, error };
}
