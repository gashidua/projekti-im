import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { LocalizedText as Text, LocalizedTextInput as TextInput, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { fontFamily, Icon, palette } from '@/components/design';
import { searchMitrovicaLocations, type SmartLocation } from '@/lib/locations';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  onLocationSelected: (location: SmartLocation | null) => void;
  label?: string;
  placeholder?: string;
  accessibilityLabel: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  leadingIcon?: string;
  onInputFocus?: () => void;
  inlineResults?: boolean;
};

export function SmartLocationPicker({ value, onChangeText, onLocationSelected, label, placeholder = 'Kërko lokacionin…', accessibilityLabel, containerStyle, inputStyle, leadingIcon, onInputFocus, inlineResults = false }: Props) {
  const [suggestions, setSuggestions] = useState<SmartLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [selected, setSelected] = useState<SmartLocation | null>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setSuggestions([]);
      setMessage(null);
      if (selected?.label === value || !focused || value.trim().length < 2) {
        setLoading(false);
        return;
      }
      setLoading(true);
      void searchMitrovicaLocations(value, controller.signal)
        .then((results) => {
          if (controller.signal.aborted) return;
          setSuggestions(results);
          if (!results.length) setMessage('Nuk u gjet asnjë lokacion në Komunën e Mitrovicës.');
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setMessage(error instanceof Error ? error.message : 'Kërkimi i lokacioneve dështoi. Provo përsëri.');
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, focused, selected]);

  const changeText = (text: string) => {
    setFocused(true);
    if (selected && text !== selected.label) {
      setSelected(null);
      onLocationSelected(null);
    }
    onChangeText(text);
  };

  const chooseLocation = (location: SmartLocation) => {
    setSelected(location);
    setSuggestions([]);
    setMessage(null);
    onLocationSelected(location);
    onChangeText(location.label);
  };

  const clearLocation = () => {
    setSelected(null);
    setSuggestions([]);
    setMessage(null);
    onLocationSelected(null);
    onChangeText('');
  };

  const showDropdown = focused && (loading || Boolean(message) || suggestions.length > 0);

  return (
    <View style={[styles.root, containerStyle, focused && styles.activeRoot]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.inputRow}>
        {leadingIcon ? <View style={styles.leading}><Icon name={leadingIcon} size={18} /></View> : null}
        <TextInput
          accessibilityLabel={accessibilityLabel}
          autoCorrect={false}
          onBlur={() => { setTimeout(() => setFocused(false), 180); }}
          onChangeText={changeText}
          onFocus={() => { setFocused(true); onInputFocus?.(); }}
          placeholder={placeholder}
          placeholderTextColor={palette.muted}
          style={[styles.input, inputStyle]}
          value={value}
          returnKeyType="search"
        />
        {value.length > 0 ? <Pressable accessibilityRole="button" accessibilityLabel="Pastro lokacionin" hitSlop={8} onPress={clearLocation} style={styles.clearButton}><Text style={styles.clearText}>×</Text></Pressable> : null}
      </View>
      {showDropdown ? (
        <View style={[styles.dropdown, inlineResults && styles.inlineDropdown]}>
          {loading ? <View style={styles.statusRow}><ActivityIndicator size="small" color={palette.blue} /><Text style={styles.statusText}>Duke kërkuar lokacione…</Text></View> : null}
          {message ? <Text accessibilityLiveRegion="polite" style={styles.statusText}>{message}</Text> : null}
          {suggestions.length ? <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="none" nestedScrollEnabled style={styles.results}>
            {suggestions.map((location) => <Pressable key={`${location.latitude}:${location.longitude}`} accessibilityRole="button" onPress={() => chooseLocation(location)} style={styles.result}>
              <Text style={styles.resultTitle}>{location.label}</Text>
              <Text style={styles.resultHint}>Mitrovicë, Kosovë</Text>
            </Pressable>)}
          </ScrollView> : null}
          <Text style={styles.attribution}>© OpenStreetMap contributors · geoBoundaries (CC BY-SA 2.0)</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { minWidth: 0, position: 'relative', zIndex: 1 },
  activeRoot: { zIndex: 30 },
  label: { color: palette.ink, fontFamily, fontSize: 13, fontWeight: '700', marginBottom: 7 },
  inputRow: { minHeight: 50, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: palette.line, borderRadius: 12, backgroundColor: '#111610' },
  input: { flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: 14, paddingVertical: 12, color: palette.ink, fontFamily, fontSize: 15 },
  leading: { paddingLeft: 12 },
  clearButton: { width: 40, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  clearText: { color: palette.muted, fontSize: 25, lineHeight: 28 },
  dropdown: { position: 'absolute', top: 55, left: 0, right: 0, maxHeight: 280, borderRadius: 12, borderWidth: 1, borderColor: palette.line, backgroundColor: '#191F16', boxShadow: '0 12px 28px rgba(0,0,0,0.42)', zIndex: 40, elevation: 12, overflow: 'hidden' },
  inlineDropdown: { position: 'relative', top: 0, left: 0, right: 0, marginTop: 6 },
  results: { maxHeight: 235 },
  result: { paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.line },
  resultTitle: { color: palette.ink, fontFamily, fontSize: 14, fontWeight: '600' },
  resultHint: { color: palette.muted, fontFamily, fontSize: 11, marginTop: 3 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 14 },
  statusText: { color: palette.muted, fontFamily, fontSize: 13, lineHeight: 19, padding: 14 },
  attribution: { color: palette.muted, fontFamily, fontSize: 9, paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.line },
});
