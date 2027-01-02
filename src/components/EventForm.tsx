import { useRef, useState } from 'react';
import { Action, fontFamily } from '@/components/design';
import { StyleSheet, View } from 'react-native';
import { LocalizedText as Text, LocalizedTextInput as TextInput, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import { eventCategories, type Event } from '@/types/event';
import { DatePickerField, TimePickerField } from '@/components/DateTimeFields';
import { SmartLocationPicker } from '@/components/SmartLocationPicker';
import { isEventDate } from '@/lib/event-filters';
import { mitrovicaToday } from '@/lib/mitrovica-time';
import type { SmartLocation } from '@/lib/locations';
import { EventPhotoField } from '@/components/EventPhotoField';
type EventDraft = Omit<Event, "id">;

const emptyDraft = (): EventDraft => ({
  titulli: "",
  data: "",
  ora: "",
  data_perfundimit: "",
  ora_perfundimit: "",
  vendi: "",
  kategoria: "Muzikë",
  pershkrimi: "",
});

export function EventForm({ onSaved, event, onFieldFocus }: { onSaved: () => void; event?: Event; onFieldFocus?: (y: number) => void }) {
  const fieldPositions = useRef<Record<string, number>>({});
  const trackField = (name: string, y: number) => { fieldPositions.current[name] = y; };
  const focusField = (name: string) => onFieldFocus?.(fieldPositions.current[name] ?? 0);
  const [draft, setDraft] = useState<EventDraft>(() => event ? {
    titulli: event.titulli, data: event.data, ora: event.ora,
    data_perfundimit: event.data_perfundimit ?? '', ora_perfundimit: event.ora_perfundimit ?? '',
    vendi: event.vendi, kategoria: event.kategoria, pershkrimi: event.pershkrimi,
    titulli_en: event.titulli_en ?? '', pershkrimi_en: event.pershkrimi_en ?? '',
    foto_url: event.foto_url || event.imazhi_url || event.image_url || null,
  } : emptyDraft());
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<SmartLocation | null>(null);
  const saveEvent = async () => {
    setFormMessage(null);

    if (!supabase) {
      setFormMessage(supabaseConfigError);
      return;
    }

    const payload = {
      ...draft,
      titulli: draft.titulli.trim(),
      vendi: draft.vendi.trim(),
      pershkrimi: draft.pershkrimi.trim(),
    };
    if (!payload.foto_url && !event?.foto_url) delete payload.foto_url;
    if (!payload.titulli_en?.trim() || !payload.pershkrimi_en?.trim()) {
      setFormMessage('Plotëso titullin dhe përshkrimin në anglisht.');
      return;
    }
    payload.titulli_en = payload.titulli_en.trim();
    payload.pershkrimi_en = payload.pershkrimi_en.trim();
    const keepsExistingLocation = Boolean(event && payload.vendi === event.vendi);
    const hasValidLocation = keepsExistingLocation || selectedLocation?.label === payload.vendi;
    payload.latitude = keepsExistingLocation ? event?.latitude ?? null : selectedLocation?.latitude ?? null;
    payload.longitude = keepsExistingLocation ? event?.longitude ?? null : selectedLocation?.longitude ?? null;
    const endDate = payload.data_perfundimit ?? "";
    const endTime = payload.ora_perfundimit ?? "";
    const todayKey = mitrovicaToday();
    const validTime = (value: string) => {
      if (!/^\d{2}:\d{2}$/.test(value)) return false;
      const [hour, minute] = value.split(":").map(Number);
      return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
    };

    if (!hasValidLocation) {
      setFormMessage('Zgjidh një lokacion nga sugjerimet e Komunës së Mitrovicës.');
      return;
    }

    if (
      !payload.titulli ||
      !payload.vendi ||
      !hasValidLocation ||
      !payload.pershkrimi ||
      !isEventDate(payload.data) || payload.data < todayKey ||
      !validTime(payload.ora) ||
      !isEventDate(endDate) || endDate < payload.data ||
      !validTime(endTime) ||
      `${endDate}T${endTime}` <= `${payload.data}T${payload.ora}`
    ) {
      setFormMessage("Plotëso fushat e detyrueshme. Zgjidh data të ardhshme dhe sigurohu që përfundimi të jetë pas fillimit.");
      return;
    }

    setSaving(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const ownerId = sessionData.session?.user.id;
      if (!ownerId) { setFormMessage('Hyr me llogarinë e administratorit për të ruajtur eventin.'); return; }
      const { error: insertError } = event
        ? await supabase.from("eventet").update(payload).eq('id', event.id).eq('pronari_id', ownerId).select('id').single()
        : await supabase.from("eventet").insert(payload);

      if (insertError) {
        if (insertError.code === 'PGRST204' && /titulli_en|pershkrimi_en/i.test(insertError.message)) {
          setFormMessage('Ekzekuto supabase/event_english_translation.sql në Supabase SQL Editor për të ruajtur përkthimet.');
          return;
        }
        if (insertError.code === 'PGRST204' && /foto_(url|utl)/i.test(insertError.message)) {
          setFormMessage('Fusha e fotos mungon në databazë. Për ruajtjen e fotos, ekzekuto supabase/event_photo.sql në Supabase SQL Editor.');
          return;
        }
        setFormMessage(`Nuk u ruajt eventi: ${insertError.message}`);
        return;
      }

      if (!event) setDraft(emptyDraft());
      setFormMessage(event ? "Ndryshimet u ruajtën." : "Eventi u ruajt.");
      onSaved();
    } catch (insertError) {
      setFormMessage(
        insertError instanceof Error
          ? `Gabim gjatë ruajtjes: ${insertError.message}`
          : "Ndodhi një gabim gjatë ruajtjes së eventit.",
      );
    } finally {
      setSaving(false);
    }
  };


  return (
        <View style={styles.form}>
          <Text style={styles.formTitle}>{event ? 'Ndrysho eventin' : 'Shto event'}</Text>
          <Text style={styles.formHint}>
            {event ? 'Përditëso të dhënat e eventit.' : 'Hyr në llogari para se të shtosh një event.'}
          </Text>
          <View onLayout={e => trackField('title', e.nativeEvent.layout.y)}><TextInput
            accessibilityLabel="Titulli në shqip"
            onFocus={() => focusField('title')}
            onChangeText={(value) => setDraft((current) => ({ ...current, titulli: value }))}
            placeholder="Titulli në shqip"
            placeholderTextColor="#A6AA9D"
            style={styles.input}
            value={draft.titulli}
          /></View>
          <TextInput
            accessibilityLabel="Titulli në anglisht"
            placeholder="Titulli në anglisht"
            placeholderTextColor="#A6AA9D"
            style={styles.input}
            value={draft.titulli_en ?? ''}
            onChangeText={value => setDraft(current => ({ ...current, titulli_en: value }))}
          />
          <View style={styles.formRow}>
            <DatePickerField
              label="Data e eventit"
              value={draft.data}
              onChange={(value) => setDraft((current) => ({ ...current, data: value, data_perfundimit: current.data_perfundimit && current.data_perfundimit < value ? value : current.data_perfundimit }))}
            />
            <TimePickerField
              label="Ora e eventit"
              value={draft.ora}
              onChange={(value) => setDraft((current) => ({ ...current, ora: value }))}
            />
          </View>
          <View style={styles.formRow}>
            <DatePickerField
              label="Data e përfundimit"
              value={draft.data_perfundimit ?? ""}
              minimumDate={draft.data || undefined}
              onChange={(value) => setDraft((current) => ({ ...current, data_perfundimit: value }))}
            />
            <TimePickerField
              label="Ora e përfundimit"
              value={draft.ora_perfundimit ?? ""}
              onChange={(value) => setDraft((current) => ({ ...current, ora_perfundimit: value }))}
            />
          </View>
          <View onLayout={e => trackField('location', e.nativeEvent.layout.y)}><SmartLocationPicker
            accessibilityLabel="Vendi i eventit"
            inlineResults
            label="Vendi"
            onChangeText={(value) => setDraft((current) => ({ ...current, vendi: value }))}
            onLocationSelected={setSelectedLocation}
            onInputFocus={() => focusField('location')}
            placeholder="Kërko në Komunën e Mitrovicës…"
            value={draft.vendi}
          /></View>
          <Text style={styles.fieldLabel}>Kategoria</Text>
          <View style={styles.categories}>
            {eventCategories.map((category) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: draft.kategoria === category }}
                key={category}
                onPress={() => setDraft((current) => current.kategoria === category ? current : ({ ...current, kategoria: category, foto_url: null }))}
                style={[
                  styles.categoryOption,
                  draft.kategoria === category && styles.selectedCategory,
                ]}
              >
                <Text
                  style={[
                    styles.categoryOptionText,
                    draft.kategoria === category && styles.selectedCategoryText,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            ))}
          </View>
          <EventPhotoField category={draft.kategoria} photo={draft.foto_url ?? null} onChange={photo => setDraft(current => ({ ...current, foto_url: photo }))} />
          <View onLayout={e => trackField('description', e.nativeEvent.layout.y)}><TextInput
            accessibilityLabel="Përshkrimi në shqip"
            onFocus={() => focusField('description')}
            multiline
            onChangeText={(value) => setDraft((current) => ({ ...current, pershkrimi: value }))}
            placeholder="Përshkrimi në shqip"
            placeholderTextColor="#A6AA9D"
            style={[styles.input, styles.descriptionInput]}
            value={draft.pershkrimi}
          /></View>
          <TextInput
            accessibilityLabel="Përshkrimi në anglisht"
            placeholder="Përshkrimi në anglisht"
            placeholderTextColor="#A6AA9D"
            multiline
            style={[styles.input, styles.descriptionInput]}
            value={draft.pershkrimi_en ?? ''}
            onChangeText={value => setDraft(current => ({ ...current, pershkrimi_en: value }))}
          />
          {formMessage ? (
            <Text accessibilityLiveRegion="polite" style={styles.formMessage}>
              {formMessage}
            </Text>
          ) : null}
          <Action icon="plus" disabled={saving} onPress={() => void saveEvent()}>
            {saving ? "Duke ruajtur…" : event ? "Ruaj ndryshimet" : "Ruaj eventin"}
          </Action>
        </View>

  );
}
const styles = StyleSheet.create({
  form: { gap: 14, padding: 26, borderRadius: 24, backgroundColor: '#191F16', borderWidth: 1, borderColor: '#343D2C', boxShadow: '0 12px 34px rgba(9,11,9,0.36)' },
  formTitle: { color: '#F5F5F0', fontFamily, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  formHint: { color: '#A6AA9D', fontFamily, fontSize: 14, lineHeight: 22 },
  input: { minHeight: 50, paddingHorizontal: 15, paddingVertical: 13, borderRadius: 12, borderWidth: 1, borderColor: '#343D2C', color: '#F5F5F0', backgroundColor: '#111610', fontFamily, fontSize: 15 },
  formRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  halfInput: { flex: 1, minWidth: 135 },
  fieldLabel: { color: '#F5F5F0', fontFamily, fontSize: 13, fontWeight: '700' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryOption: { paddingHorizontal: 15, paddingVertical: 11, borderRadius: 10, backgroundColor: '#232A1B', borderWidth: 1, borderColor: '#4B5930' },
  selectedCategory: { backgroundColor: '#687D36' },
  categoryOptionText: { color: '#A6AA9D', fontFamily, fontSize: 13, fontWeight: '600' },
  selectedCategoryText: { color: '#fff' },
  descriptionInput: { minHeight: 110, textAlignVertical: 'top' },
  formMessage: { color: '#F5F5F0', fontFamily, fontSize: 14, lineHeight: 22 },
});
