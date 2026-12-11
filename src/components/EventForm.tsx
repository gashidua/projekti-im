import { useState } from 'react';
import { Action, fontFamily } from '@/components/design';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import { eventCategories, type Event } from '@/types/event';
import { DatePickerField, TimePickerField } from '@/components/DateTimeFields';
import { isEventDate } from '@/lib/event-filters';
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

export function EventForm({ onSaved }: { onSaved: () => void }) {
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const saveEvent = async () => {
    setFormMessage(null);

    if (!supabase) {
      setFormMessage(supabaseConfigError);
      return;
    }

    const event = {
      ...draft,
      titulli: draft.titulli.trim(),
      vendi: draft.vendi.trim(),
      pershkrimi: draft.pershkrimi.trim(),
    };
    const endDate = event.data_perfundimit ?? "";
    const endTime = event.ora_perfundimit ?? "";
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const validTime = (value: string) => {
      if (!/^\d{2}:\d{2}$/.test(value)) return false;
      const [hour, minute] = value.split(":").map(Number);
      return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
    };

    if (
      !event.titulli ||
      !event.vendi ||
      !event.pershkrimi ||
      !isEventDate(event.data) || event.data < todayKey ||
      !validTime(event.ora) ||
      !isEventDate(endDate) || endDate < event.data ||
      !validTime(endTime) ||
      `${endDate}T${endTime}` <= `${event.data}T${event.ora}`
    ) {
      setFormMessage("Plotëso fushat e detyrueshme. Zgjidh data të ardhshme dhe sigurohu që përfundimi të jetë pas fillimit.");
      return;
    }

    setSaving(true);
    try {
      const { error: insertError } = await supabase.from("eventet").insert(event);

      if (insertError) {
        setFormMessage(`Nuk u ruajt eventi: ${insertError.message}`);
        return;
      }

      setDraft(emptyDraft());
      setFormMessage("Eventi u ruajt.");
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
          <Text style={styles.formTitle}>Shto event</Text>
          <Text style={styles.formHint}>
            Hyr në llogari para se të shtosh një event.
          </Text>
          <TextInput
            accessibilityLabel="Titulli i eventit"
            onChangeText={(value) => setDraft((current) => ({ ...current, titulli: value }))}
            placeholder="Titulli i eventit"
            placeholderTextColor="#737C91"
            style={styles.input}
            value={draft.titulli}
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
          <TextInput
            accessibilityLabel="Vendi i eventit"
            onChangeText={(value) => setDraft((current) => ({ ...current, vendi: value }))}
            placeholder="Vendi"
            placeholderTextColor="#737C91"
            style={styles.input}
            value={draft.vendi}
          />
          <Text style={styles.fieldLabel}>Kategoria</Text>
          <View style={styles.categories}>
            {eventCategories.map((category) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: draft.kategoria === category }}
                key={category}
                onPress={() => setDraft((current) => ({ ...current, kategoria: category }))}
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
          <TextInput
            accessibilityLabel="Përshkrimi i eventit"
            multiline
            onChangeText={(value) => setDraft((current) => ({ ...current, pershkrimi: value }))}
            placeholder="Përshkrimi"
            placeholderTextColor="#737C91"
            style={[styles.input, styles.descriptionInput]}
            value={draft.pershkrimi}
          />
          {formMessage ? (
            <Text accessibilityLiveRegion="polite" style={styles.formMessage}>
              {formMessage}
            </Text>
          ) : null}
          <Action icon="plus" disabled={saving} onPress={() => void saveEvent()}>
            {saving ? "Duke ruajtur…" : "Ruaj eventin"}
          </Action>
        </View>

  );
}
const styles = StyleSheet.create({
  form: { gap: 14, padding: 26, borderRadius: 24, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E7E9F2', boxShadow: '0 8px 30px rgba(24,35,77,0.04)' },
  formTitle: { color: '#202943', fontFamily, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  formHint: { color: '#737C91', fontFamily, fontSize: 14, lineHeight: 22 },
  input: { minHeight: 50, paddingHorizontal: 15, paddingVertical: 13, borderRadius: 12, borderWidth: 1, borderColor: '#E7E9F2', color: '#202943', backgroundColor: '#f9faff', fontFamily, fontSize: 15 },
  formRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  halfInput: { flex: 1, minWidth: 135 },
  fieldLabel: { color: '#202943', fontFamily, fontSize: 13, fontWeight: '700' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryOption: { paddingHorizontal: 15, paddingVertical: 11, borderRadius: 10, backgroundColor: '#F0EDFA' },
  selectedCategory: { backgroundColor: '#7952C7' },
  categoryOptionText: { color: '#6344ad', fontFamily, fontSize: 13, fontWeight: '600' },
  selectedCategoryText: { color: '#fff' },
  descriptionInput: { minHeight: 110, textAlignVertical: 'top' },
  formMessage: { color: '#202943', fontFamily, fontSize: 14, lineHeight: 22 },
});
