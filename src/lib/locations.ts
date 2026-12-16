export type SmartLocation = {
  label: string;
  latitude: number;
  longitude: number;
};

type Point = [number, number];
type Ring = Point[];
type Polygon = Ring[];
type MunicipalityFeature = {
  type: 'Feature';
  properties?: { shapeName?: string; shapeISO?: string };
  geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: Polygon | Polygon[] };
};

function isMitrovicaSouthBoundary(name: string | undefined) {
  if (!name) return false;
  const normalized = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en').replace(/[^a-z0-9]+/g, ' ').trim();
  return normalized.includes('mitrovic') && !/(north|veriore|sever|nord|mitrovica e veriut)/.test(normalized);
}
const boundaryUrl = 'https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/XKX/ADM2/geoBoundaries-XKX-ADM2_simplified.geojson';
const geocoderUrl = 'https://photon.komoot.io/api/';
let municipalityPolygons: Polygon[] | null = null;
let boundaryRequest: Promise<Polygon[]> | null = null;

function pointOnSegment(point: Point, start: Point, end: Point) {
  const cross = (point[1] - start[1]) * (end[0] - start[0]) - (point[0] - start[0]) * (end[1] - start[1]);
  if (Math.abs(cross) > 1e-10) return false;
  return point[0] >= Math.min(start[0], end[0]) - 1e-10 && point[0] <= Math.max(start[0], end[0]) + 1e-10 &&
    point[1] >= Math.min(start[1], end[1]) - 1e-10 && point[1] <= Math.max(start[1], end[1]) + 1e-10;
}

function insideRing(point: Point, ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j], b = ring[i];
    if (pointOnSegment(point, a, b)) return true;
    if ((a[1] > point[1]) !== (b[1] > point[1]) && point[0] < ((b[0] - a[0]) * (point[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

function insidePolygon(point: Point, polygon: Polygon) {
  return Boolean(polygon[0] && insideRing(point, polygon[0]) && !polygon.slice(1).some((hole) => insideRing(point, hole)));
}

async function getMunicipalityPolygons() {
  if (municipalityPolygons) return municipalityPolygons;
  if (!boundaryRequest) {
    boundaryRequest = (async () => {
      const response = await fetch(boundaryUrl);
      if (!response.ok) throw new Error('Kufiri administrativ nuk mund të ngarkohet. Kontrollo lidhjen dhe provo përsëri.');
      const data = await response.json() as { features?: MunicipalityFeature[] };
      const feature = data.features?.find((item) => isMitrovicaSouthBoundary(item.properties?.shapeName));
      if (!feature?.geometry?.coordinates) throw new Error('Kufiri administrativ i Mitrovicës nuk u gjet.');
      const coordinates = feature.geometry.coordinates;
      const polygons = feature.geometry.type === 'Polygon' ? [coordinates as Polygon] : coordinates as Polygon[];
      municipalityPolygons = polygons;
      return polygons;
    })().finally(() => { boundaryRequest = null; });
  }
  return boundaryRequest;
}

function locationLabel(properties: Record<string, unknown>) {
  const name = [properties.name, properties.street, properties.locality, properties.city]
    .find((value): value is string => typeof value === 'string' && value.trim().length > 0)?.trim() ?? '';
  if (!name) return '';
  const secondary = [properties.street, properties.housenumber, properties.district]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0 && value.trim().toLocaleLowerCase() !== name.toLocaleLowerCase())
    .map((value) => value.trim());
  return [name, ...secondary].join(', ');
}

export async function searchMitrovicaLocations(query: string, signal?: AbortSignal): Promise<SmartLocation[]> {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length < 2) return [];

  const polygons = await getMunicipalityPolygons();
  const params = new URLSearchParams({
    q: trimmedQuery,
    limit: '40',
    lang: 'sq',
    bbox: '20.55,42.75,21.15,43.15',
  });
  const response = await fetch(`${geocoderUrl}?${params.toString()}`, { signal });
  if (!response.ok) throw new Error('Kërkimi i lokacioneve është përkohësisht i padisponueshëm. Provo përsëri.');
  const data = await response.json() as { features?: Array<{ geometry?: { coordinates?: number[] }; properties?: Record<string, unknown> }> };
  const seen = new Set<string>();
  return (data.features ?? []).flatMap((feature) => {
    const coordinates = feature.geometry?.coordinates;
    const properties = feature.properties;
    if (!coordinates || coordinates.length < 2 || !properties) return [];
    const [longitude, latitude] = coordinates;
    if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || !polygons.some((polygon) => insidePolygon([longitude, latitude], polygon))) return [];
    const label = locationLabel(properties);
    const key = label.toLocaleLowerCase('sq');
    if (!label || seen.has(key)) return [];
    seen.add(key);
    return [{ label, latitude, longitude }];
  });
}
