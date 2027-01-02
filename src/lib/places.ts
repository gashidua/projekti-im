import { supabase } from './supabase';
import type { Place, PlaceInput, PlacePhoto } from '@/types/place';

const bucket = 'mitrovica-places';

function client() {
  if (!supabase) throw new Error('Supabase nuk është konfiguruar.');
  return supabase;
}

export function placePhotoUrl(path: string) {
  return supabase?.storage.from(bucket).getPublicUrl(path).data.publicUrl ?? '';
}

export async function loadPlaces() {
  const { data, error } = await client().from('places').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Place[];
}

export async function loadPlace(id: string) {
  const { data, error } = await client().from('places').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as Place | null;
}

function decodePhoto(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

export async function savePlace(input: PlaceInput, photos: PlacePhoto[], previous?: Place) {
  const api = client();
  const { data: { session } } = await api.auth.getSession();
  if (!session || session.user.app_metadata.role !== 'admin') throw new Error('Kërkohet llogaria e administratorit.');
  const uploaded: string[] = [];
  let committed = false;
  try {
    const paths: string[] = [];
    for (const photo of photos) {
      if (photo.kind === 'stored') { paths.push(photo.path); continue; }
      const extension = photo.mimeType === 'image/png' ? 'png' : photo.mimeType === 'image/webp' ? 'webp' : 'jpg';
      const path = `${session.user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
      const { error } = await api.storage.from(bucket).upload(path, decodePhoto(photo.base64), { contentType: photo.mimeType });
      if (error) throw error;
      uploaded.push(path);
      paths.push(path);
    }
    const payload = { ...input, photo_paths: paths };
    const query = previous
      ? api.from('places').update(payload).eq('id', previous.id).select('id').single()
      : api.from('places').insert(payload).select('id').single();
    const { data, error } = await query;
    if (error) throw error;
    committed = true;
    const removed = previous?.photo_paths.filter(path => !paths.includes(path)) ?? [];
    let cleanupFailed = false;
    if (removed.length) {
      try { cleanupFailed = Boolean((await api.storage.from(bucket).remove(removed)).error); }
      catch { cleanupFailed = true; }
    }
    return { id: data.id as string, cleanupFailed };
  } catch (error) {
    if (!committed && uploaded.length) {
      try { await api.storage.from(bucket).remove(uploaded); } catch { /* Best effort cleanup. */ }
    }
    throw error;
  }
}

export async function deletePlace(place: Place) {
  const api = client();
  const { error } = await api.from('places').delete().eq('id', place.id).select('id').single();
  if (error) throw error;
  try { return !(await api.storage.from(bucket).remove(place.photo_paths)).error; }
  catch { return false; }
}
