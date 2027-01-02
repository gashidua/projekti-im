export const eventCategories = [
  "Muzikë",
  "Teatër",
  "Ceremoni",
  "Lojëra",
  "Sport",
  "Aktivitet",
] as const;

export type EventCategory = (typeof eventCategories)[number];

export type Event = {
  id: number;
  titulli: string;
  data: string;
  ora: string;
  vendi: string;
  latitude?: number | null;
  longitude?: number | null;
  kategoria: EventCategory;
  pershkrimi: string;
  titulli_en?: string | null;
  pershkrimi_en?: string | null;
  data_perfundimit?: string | null;
  ora_perfundimit?: string | null;
  status?: "Nesër" | "Po luhet tani" | null;
  pronari_id?: string | null;
  foto_url?: string | null;
  imazhi_url?: string | null;
  image_url?: string | null;
};
