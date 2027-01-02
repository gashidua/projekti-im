export type Place = {
  id: string;
  name_sq: string;
  name_en: string;
  description_sq: string;
  description_en: string;
  location_label: string;
  latitude: number;
  longitude: number;
  photo_paths: string[];
};

export type PlaceInput = Omit<Place, 'id' | 'photo_paths'>;
export type PlacePhoto =
  | { kind: 'stored'; path: string }
  | { kind: 'new'; base64: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' };
