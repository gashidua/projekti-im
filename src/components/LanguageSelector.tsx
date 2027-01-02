import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLanguage } from '@/lib/language';
import type { Language } from '@/lib/translations';

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();
  async function select(next: Language) {
    try { await setLanguage(next); }
    catch { Alert.alert(t('Gjuha'), t('Kontrollo hapësirën e pajisjes dhe provo përsëri.')); }
  }
  return <View style={styles.row}>
    <Text style={styles.label}>{t('Gjuha')}</Text>
    {([['sq', 'Shqip'], ['en', 'English']] as const).map(([code, label]) => <Pressable
      key={code} accessibilityRole="button" accessibilityState={{ selected: language === code }}
      onPress={() => void select(code)} style={[styles.option, language === code && styles.selected]}
    ><Text style={styles.optionText}>{label}</Text></Pressable>)}
  </View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  label: { color: '#A6AA9D', fontWeight: '600', marginRight: 4 },
  option: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, backgroundColor: '#191F16', borderWidth: 1, borderColor: '#343D2C' },
  selected: { backgroundColor: '#343F25', borderColor: '#8FA653' },
  optionText: { color: '#F5F5F0', fontWeight: '600' },
});
