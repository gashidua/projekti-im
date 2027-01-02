import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Event } from '@/types/event';
import { cacheEvent, readEventsByIds, readFavoriteIds, writeFavoriteIds } from './event-storage';

type Favorites = {
  ids: number[];
  events: Event[];
  ready: boolean;
  toggle: (event: Event) => Promise<void>;
};

const Context = createContext<Favorites | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [ready, setReady] = useState(false);
  const current = useRef<number[]>([]);
  const queue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const savedIds = await readFavoriteIds();
        const savedEvents = await readEventsByIds(savedIds);
        if (!active) return;
        current.current = savedIds;
        setIds(savedIds);
        setEvents(savedEvents);
      } catch { /* The app can still be used if local storage is unavailable. */ }
      finally { if (active) setReady(true); }
    })();
    return () => { active = false; };
  }, []);

  const toggle = useCallback((event: Event) => {
    const operation = queue.current.then(async () => {
      const removing = current.current.includes(event.id);
      const next = removing ? current.current.filter(id => id !== event.id) : [event.id, ...current.current];
      if (!removing) await cacheEvent(event);
      await writeFavoriteIds(next);
      current.current = next;
      setIds(next);
      setEvents(previous => removing ? previous.filter(item => item.id !== event.id) : [event, ...previous.filter(item => item.id !== event.id)]);
    });
    queue.current = operation.catch(() => {});
    return operation;
  }, []);

  return <Context.Provider value={{ ids, events, ready, toggle }}>{children}</Context.Provider>;
}

export function useFavorites() {
  const value = useContext(Context);
  if (!value) throw new Error('FavoritesProvider mungon.');
  return value;
}
