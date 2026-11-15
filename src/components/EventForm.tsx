import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { supabase, supabaseConfigError } from '@/lib/supabase';
import { eventCategories, type Event } from '@/types/event';
type EventDraft = Omit<Event, "id">;

const emptyDraft = (): EventDraft => ({
  titulli: "",
  data: "",
  ora: "",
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

    if (
      !event.titulli ||
      !event.vendi ||
      !event.pershkrimi ||
      !/^\d{4}-\d{2}-\d{2}$/.test(event.data) ||
      !/^\d{2}:\d{2}$/.test(event.ora)
    ) {
      setFormMessage("Plotëso të gjitha fushat. Datën shkruaje VVVV-MM-DD dhe orën OO:MM.");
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
            placeholderTextColor="#475569"
            style={styles.input}
            value={draft.titulli}
          />
          <View style={styles.formRow}>
            <TextInput
              accessibilityLabel="Data e eventit"
              onChangeText={(value) => setDraft((current) => ({ ...current, data: value }))}
              placeholder="Data: VVVV-MM-DD"
              placeholderTextColor="#475569"
              style={[styles.input, styles.halfInput]}
              value={draft.data}
            />
            <TextInput
              accessibilityLabel="Ora e eventit"
              onChangeText={(value) => setDraft((current) => ({ ...current, ora: value }))}
              placeholder="Ora: OO:MM"
              placeholderTextColor="#475569"
              style={[styles.input, styles.halfInput]}
              value={draft.ora}
            />
          </View>
          <TextInput
            accessibilityLabel="Vendi i eventit"
            onChangeText={(value) => setDraft((current) => ({ ...current, vendi: value }))}
            placeholder="Vendi"
            placeholderTextColor="#475569"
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
            placeholderTextColor="#475569"
            style={[styles.input, styles.descriptionInput]}
            value={draft.pershkrimi}
          />
          {formMessage ? (
            <Text accessibilityLiveRegion="polite" style={styles.formMessage}>
              {formMessage}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={() => void saveEvent()}
            style={[styles.saveButton, saving && styles.disabledButton]}
          >
            <Text style={styles.saveText}>{saving ? "Duke ruajtur…" : "Ruaj eventin"}</Text>
          </Pressable>
        </View>

  );
}
const styles = StyleSheet.create({
  form: { gap: 14, padding: 26, borderRadius: 24, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e7e9f3', boxShadow: '0 8px 30px rgba(24,35,77,0.04)' },
  formTitle: { color: '#111b40', fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  formHint: { color: '#69718b', fontSize: 14, lineHeight: 22 },
  input: { minHeight: 50, paddingHorizontal: 15, paddingVertical: 13, borderRadius: 12, borderWidth: 1, borderColor: '#e7e9f3', color: '#111b40', backgroundColor: '#f9faff', fontSize: 15 },
  formRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  halfInput: { flex: 1, minWidth: 135 },
  fieldLabel: { color: '#111b40', fontSize: 13, fontWeight: '700' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryOption: { paddingHorizontal: 15, paddingVertical: 11, borderRadius: 10, backgroundColor: '#f0edfc' },
  selectedCategory: { backgroundColor: '#7751dc' },
  categoryOptionText: { color: '#6344ad', fontSize: 13, fontWeight: '600' },
  selectedCategoryText: { color: '#fff' },
  descriptionInput: { minHeight: 110, textAlignVertical: 'top' },
  formMessage: { color: '#334155', fontSize: 14, lineHeight: 22 },
  saveButton: { alignItems: 'center', paddingVertical: 16, borderRadius: 12, backgroundColor: '#3455eb' },
  disabledButton: { opacity: 0.6 },
  saveText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});