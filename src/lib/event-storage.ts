import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Event } from '@/types/event';
import { activeEventsInMitrovicaTime } from './mitrovica-time';

const prefix = '@mitroevents/v1';
const activeKey = `${prefix}/active`;
const eventKey = (id: number) => `${prefix}/event/${id}`;
const favoritesKey = `${prefix}/favorites`;

function parseIds(value: string | null): number[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((id): id is number => Number.isSafeInteger(id)) : [];
  } catch { return []; }
}

export async function readCachedEvent(id: number): Promise<Event | null> {
  if (!Number.isSafeInteger(id)) return null;
  const value = await AsyncStorage.getItem(eventKey(id));
  if (!value) return null;
  try { return JSON.parse(value) as Event; } catch { return null; }
}

export async function readEventsByIds(ids: number[]): Promise<Event[]> {
  const entries = await Promise.all(ids.map(readCachedEvent));
  return entries.filter((event): event is Event => event !== null);
}

export async function readCachedEvents(): Promise<Event[] | null> {
  const value = await AsyncStorage.getItem(activeKey);
  if (value === null) return null;
  return activeEventsInMitrovicaTime(await readEventsByIds(parseIds(value)));
}

export async function cacheEvent(event: Event) {
  // The active-events RPC omits photos. Keep a previously loaded detail photo.
  const hasPhotoFields = 'foto_url' in event || 'imazhi_url' in event || 'image_url' in event;
  const previous = hasPhotoFields ? null : await readCachedEvent(event.id);
  const photo = previous?.foto_url || previous?.imazhi_url || previous?.image_url;
  await AsyncStorage.setItem(eventKey(event.id), JSON.stringify(photo ? { ...event, foto_url: photo } : event));
}

export async function cacheActiveEvents(events: Event[]) {
  // Store each event separately so photo data does not accumulate in one storage entry.
  await Promise.all(events.map(cacheEvent));
  await AsyncStorage.setItem(activeKey, JSON.stringify(events.map(event => event.id)));
}

export async function readFavoriteIds() {
  return parseIds(await AsyncStorage.getItem(favoritesKey));
}

export async function writeFavoriteIds(ids: number[]) {
  await AsyncStorage.setItem(favoritesKey, JSON.stringify(ids));
}
