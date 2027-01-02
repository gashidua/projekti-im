import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Event } from '@/types/event';
import { supabase, supabaseConfigError } from './supabase';
import { loadActiveEvents } from './mitrovica-time';
import { cacheActiveEvents, readCachedEvents } from './event-storage';

export function useActiveEvents(enabled = true) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (!enabled || busy.current) return;
    busy.current = true;
    let cached: Event[] | null = null;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      try { cached = await readCachedEvents(); } catch { /* Online loading can still work. */ }
      if (cached !== null) {
        setEvents(cached);
        setLoading(false);
      }
      if (!supabase) throw new Error(supabaseConfigError ?? 'Supabase nuk është konfiguruar.');
      const fresh = await loadActiveEvents(supabase, controller.signal);
      setEvents(fresh);
      setError(null);
      setOffline(false);
      try { await cacheActiveEvents(fresh); setStorageWarning(false); } catch { setStorageWarning(true); }
    } catch (cause) {
      if (cached !== null) {
        setOffline(true);
        setError(null);
      } else {
        setError(cause instanceof Error ? cause.message : 'Lidhja dështoi. Kontrollo internetin dhe provo përsëri.');
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
      busy.current = false;
    }
  }, [enabled]);

  useFocusEffect(useCallback(() => {
    if (!enabled) return;
    void refresh();
    const timer = setInterval(() => void refresh(), 30_000);
    return () => clearInterval(timer);
  }, [enabled, refresh]));

  return { events, loading, error, offline, storageWarning, refresh };
}
