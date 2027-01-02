import type { Place } from '@/types/place';

export function placeMapsUrl(place: Pick<Place, 'latitude' | 'longitude'>) {
  const destination = encodeURIComponent(`${place.latitude},${place.longitude}`);
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}
