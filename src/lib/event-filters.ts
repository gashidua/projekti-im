import type { Event, EventCategory } from '../types/event';
import { localDateTimeToInstant } from './mitrovica-time';

export function isEventDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(`${value}T00:00:00`);
  return date.getFullYear() === year && date.getMonth() + 1 === month && date.getDate() === day;
}

type Filters = { search: string; location: string; date: string; time?: string; comingSoon?: boolean; category: EventCategory | null; descending: boolean; mine: boolean; userId?: string };
const normalize = (value: string) => value.trim().toLocaleLowerCase('sq');
export function filterEvents(events: Event[], filters: Filters) {
  const now = Date.now();
  return events.filter(event => {
    const startsAt = localDateTimeToInstant(event.data, event.ora);
    return (
    (!filters.mine || Boolean(filters.userId && event.pronari_id === filters.userId)) &&
    (!filters.category || event.kategoria === filters.category) &&
    normalize(event.titulli).includes(normalize(filters.search)) &&
    normalize(event.vendi).includes(normalize(filters.location)) &&
    (!isEventDate(filters.date) || event.data === filters.date) &&
    (!filters.time || event.ora.slice(0, 5) === filters.time) &&
    (!filters.comingSoon || (Number.isFinite(startsAt) && startsAt > now))
    );
  }).sort((a, b) => `${a.data}T${a.ora}`.localeCompare(`${b.data}T${b.ora}`) * (filters.comingSoon ? 1 : filters.descending ? -1 : 1));
}
