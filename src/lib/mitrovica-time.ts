import type { SupabaseClient } from '@supabase/supabase-js';
import type { Event } from '@/types/event';

// IANA does not publish Europe/Pristina as a zone name; Kosovo follows
// Europe/Belgrade's same seasonal clock rules.
export const MITROVICA_TIME_ZONE = 'Europe/Belgrade';

const zoneFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: MITROVICA_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function partsFor(instant: Date) {
  const values = Object.fromEntries(zoneFormatter.formatToParts(instant).map(part => [part.type, part.value]));
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    second: Number(values.second),
  };
}

function localDate(instant: Date) {
  const { year, month, day } = partsFor(instant);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function mitrovicaToday() {
  return localDate(new Date());
}

export function localDateTimeToInstant(date: string, time: string) {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const timeMatch = /^(\d{2}):(\d{2})/.exec(time);
  if (!dateMatch || !timeMatch) return Number.NaN;
  const [, year, month, day] = dateMatch.map(Number);
  const [, hour, minute] = timeMatch.map(Number);
  const desiredLocalAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  let instant = desiredLocalAsUtc;

  // Resolve the offset for that calendar date; this accounts for summer time.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const local = partsFor(new Date(instant));
    const representedAsUtc = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second);
    const adjustment = representedAsUtc - instant;
    const next = desiredLocalAsUtc - adjustment;
    if (next === instant) break;
    instant = next;
  }
  return instant;
}

export function activeEventsInMitrovicaTime(events: Event[], now = Date.now()): Event[] {
  const today = localDate(new Date(now));
  const tomorrowDate = new Date(`${today}T00:00:00Z`);
  tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1);
  const tomorrow = tomorrowDate.toISOString().slice(0, 10);

  return events.flatMap(event => {
    const start = localDateTimeToInstant(event.data, event.ora);
    const hasEnd = Boolean(event.data_perfundimit && event.ora_perfundimit);
    const end = hasEnd ? localDateTimeToInstant(event.data_perfundimit!, event.ora_perfundimit!) : Number.NaN;
    const upcomingOrOngoing = Number.isFinite(start) && (start >= now || (hasEnd && start <= now && end > now));
    if (!upcomingOrOngoing) return [];
    return [{
      ...event,
      status: start <= now && hasEnd && end > now ? 'Po luhet tani' : event.data === tomorrow ? 'Nesër' : null,
    }];
  });
}

export function isPristinaTimezoneError(error: unknown) {
  const message = error instanceof Error
    ? error.message
    : typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string'
      ? error.message
      : String(error ?? '');
  return /Europe\/Pristina/i.test(message) && /(time\s*zone|timezone).*(not recognized|does not exist|unknown)/i.test(message);
}

export async function loadActiveEvents(client: SupabaseClient, signal?: AbortSignal): Promise<Event[]> {
  const request = client.rpc('eventet_aktive');
  const { data, error } = await (signal ? request.abortSignal(signal) : request);
  if (!error) return (data ?? []) as Event[];
  if (!isPristinaTimezoneError(error)) throw error;

  const fallbackRequest = client.from('eventet').select('*').order('data', { ascending: true }).order('ora', { ascending: true });
  const fallback = await (signal ? fallbackRequest.abortSignal(signal) : fallbackRequest);
  if (fallback.error) throw fallback.error;
  return activeEventsInMitrovicaTime((fallback.data ?? []) as Event[]);
}

export async function loadActiveEventById(client: SupabaseClient, id: number): Promise<Event | null> {
  const { data, error } = await client.rpc('eventet_aktive').eq('id', id).maybeSingle();
  if (!error) return (data as Event | null) ?? null;
  if (!isPristinaTimezoneError(error)) throw error;

  const fallback = await client.from('eventet').select('*').eq('id', id).maybeSingle();
  if (fallback.error) throw fallback.error;
  if (!fallback.data) return null;
  return activeEventsInMitrovicaTime([fallback.data as Event])[0] ?? null;
}
