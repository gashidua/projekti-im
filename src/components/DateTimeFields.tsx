import { useMemo, useState } from "react";
import { Modal, ScrollView, StyleSheet, View } from "react-native";
import { LocalizedText as Text, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { fontFamily, palette } from "@/components/design";
import { mitrovicaToday } from "@/lib/mitrovica-time";
import { useLanguage } from "@/lib/language";

type DateFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  minimumDate?: string;
};

const weekdays = ["Hën", "Mar", "Mër", "Enj", "Pre", "Sht", "Die"];
const twoDigits = (value: number) => String(value).padStart(2, "0");

function dateKey(date: Date) {
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

function parseDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return dateKey(date) === value ? date : null;
}

export function DatePickerField({ label, value, onChange, minimumDate }: DateFieldProps) {
  const { locale, t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [month, setMonth] = useState(() => parseDate(value) ?? parseDate(mitrovicaToday()) ?? new Date());
  const today = mitrovicaToday();
  const minDate = minimumDate ?? today;
  const selected = parseDate(value);
  const days = useMemo(() => {
    const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = (firstOfMonth.getDay() + 6) % 7;
    return Array.from({ length: 42 }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - offset + 1));
  }, [month]);
  const monthName = month.toLocaleDateString(locale, { month: "long", year: "numeric" });
  const display = selected?.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });

  function moveMonth(amount: number) {
    setMonth(current => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  return <>
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${t(label)}: ${display ?? t("Zgjidh datën")}`} onPress={() => { setMonth(selected ?? parseDate(mitrovicaToday()) ?? new Date()); setVisible(true); }} style={styles.trigger}>
        <Text style={display ? styles.value : styles.placeholder}>{display ?? "Zgjidh datën"}</Text>
        <Text accessibilityElementsHidden style={styles.triggerIcon}>▦</Text>
      </Pressable>
    </View>
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <View style={styles.dialogHeader}>
            <View style={styles.headingCopy}>
              <Text style={styles.eyebrow}>ZGJIDH DATËN</Text>
              <Text style={styles.dialogTitle}>{monthName}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Muaji i kaluar" onPress={() => moveMonth(-1)} style={styles.monthButton}><Text style={styles.monthArrow}>‹</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Muaji i ardhshëm" onPress={() => moveMonth(1)} style={styles.monthButton}><Text style={styles.monthArrow}>›</Text></Pressable>
          </View>
          <View style={styles.calendarGrid}>
            {weekdays.map(day => <Text key={day} style={styles.weekday}>{day}</Text>)}
            {days.map((day, index) => {
              const key = dateKey(day);
              const inMonth = day.getMonth() === month.getMonth();
              const disabled = key < minDate;
              const isSelected = key === value;
              return <Pressable
                key={`${key}-${index}`}
                accessibilityRole="button"
                accessibilityLabel={day.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}
                accessibilityState={{ selected: isSelected, disabled }}
                disabled={disabled}
                onPress={() => { onChange(key); setVisible(false); }}
                style={[styles.day, isSelected && styles.selectedDay, !inMonth && styles.otherMonthDay]}
              ><Text style={[styles.dayText, isSelected && styles.selectedDayText, disabled && styles.disabledDayText]}>{day.getDate()}</Text></Pressable>;
            })}
          </View>
          <Pressable accessibilityRole="button" onPress={() => { setMonth(parseDate(mitrovicaToday()) ?? new Date()); }} style={styles.todayButton}><Text style={styles.todayText}>Shko te ky muaj</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => setVisible(false)} style={styles.cancelButton}><Text style={styles.cancelText}>Mbyll</Text></Pressable>
        </View>
      </View>
    </Modal>
  </>;
}

type TimeFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export function TimePickerField({ label, value, onChange }: TimeFieldProps) {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);
  const currentDisplay = /^\d{2}:\d{2}$/.test(value) ? value : null;

  function openPicker() {
    const [currentHour, currentMinute] = /^\d{2}:\d{2}$/.test(value) ? value.split(":").map(Number) : [12, 0];
    setHour(currentHour);
    setMinute(currentMinute);
    setVisible(true);
  }

  function confirm() {
    onChange(`${twoDigits(hour)}:${twoDigits(minute)}`);
    setVisible(false);
  }

  return <>
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${t(label)}: ${currentDisplay ?? t("Zgjidh orën")}`} onPress={openPicker} style={styles.trigger}>
        <Text style={currentDisplay ? styles.value : styles.placeholder}>{currentDisplay ?? "Zgjidh orën"}</Text>
        <Text accessibilityElementsHidden style={styles.triggerIcon}>◷</Text>
      </Pressable>
    </View>
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <Text style={styles.eyebrow}>ZGJIDH ORËN · FORMAT 24-ORËSH</Text>
          <Text style={styles.dialogTitle}>{twoDigits(hour)}:{twoDigits(minute)}</Text>
          <View style={styles.timeColumns}>
            <View style={styles.timeColumn}>
              <Text style={styles.columnLabel}>ORA</Text>
              <ScrollView style={styles.timeScroll} contentContainerStyle={styles.timeOptions} showsVerticalScrollIndicator>
                {Array.from({ length: 24 }, (_, option) => <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: hour === option }} onPress={() => setHour(option)} style={[styles.timeOption, hour === option && styles.selectedTimeOption]}>
                  <Text style={[styles.timeOptionText, hour === option && styles.selectedTimeText]}>{twoDigits(option)}</Text>
                </Pressable>)}
              </ScrollView>
            </View>
            <View style={styles.timeColumn}>
              <Text style={styles.columnLabel}>MINUTAT</Text>
              <ScrollView style={styles.timeScroll} contentContainerStyle={styles.timeOptions} showsVerticalScrollIndicator>
                {Array.from({ length: 60 }, (_, option) => <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: minute === option }} onPress={() => setMinute(option)} style={[styles.timeOption, minute === option && styles.selectedTimeOption]}>
                  <Text style={[styles.timeOptionText, minute === option && styles.selectedTimeText]}>{twoDigits(option)}</Text>
                </Pressable>)}
              </ScrollView>
            </View>
          </View>
          <Pressable accessibilityRole="button" onPress={confirm} style={styles.confirmButton}><Text style={styles.confirmText}>Zgjidh orën</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => setVisible(false)} style={styles.cancelButton}><Text style={styles.cancelText}>Anulo</Text></Pressable>
        </View>
      </View>
    </Modal>
  </>;
}

const styles = StyleSheet.create({
  field: { flex: 1, minWidth: 145, gap: 7 },
  label: { color: palette.ink, fontFamily, fontSize: 13, fontWeight: "700" },
  trigger: { minHeight: 50, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: "#343D2C", backgroundColor: "#111610", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  value: { flexShrink: 1, color: palette.ink, fontFamily, fontSize: 15 },
  placeholder: { flexShrink: 1, color: palette.muted, fontFamily, fontSize: 15 },
  triggerIcon: { color: palette.violet, fontSize: 19 },
  backdrop: { flex: 1, padding: 18, backgroundColor: "rgba(9, 11, 9, 0.82)", alignItems: "center", justifyContent: "center" },
  dialog: { width: "100%", maxWidth: 460, maxHeight: "92%", padding: 20, borderRadius: 22, backgroundColor: "#191F16", borderWidth: 1, borderColor: "#343D2C", gap: 14, boxShadow: "0 18px 54px rgba(9, 11, 9, 0.5)" },
  dialogHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  headingCopy: { flex: 1, gap: 5 },
  eyebrow: { color: palette.violet, fontFamily, fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
  dialogTitle: { color: palette.ink, fontFamily, fontSize: 23, fontWeight: "800", textTransform: "capitalize" },
  monthButton: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#232A1B", borderWidth: 1, borderColor: "#4B5930" },
  monthArrow: { color: palette.violet, fontFamily, fontSize: 28, lineHeight: 30, fontWeight: "700" },
  calendarGrid: { flexDirection: "row", flexWrap: "wrap" },
  weekday: { width: `${100 / 7}%`, textAlign: "center", paddingVertical: 7, color: palette.muted, fontFamily, fontSize: 11, fontWeight: "700" },
  day: { width: `${100 / 7}%`, aspectRatio: 1.15, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  dayText: { color: palette.ink, fontFamily, fontSize: 14, fontWeight: "600" },
  selectedDay: { backgroundColor: palette.violet },
  selectedDayText: { color: "#fff" },
  otherMonthDay: { opacity: 0.4 },
  disabledDayText: { color: "#72776B" },
  todayButton: { alignSelf: "flex-start", paddingVertical: 7 },
  todayText: { color: palette.blue, fontFamily, fontSize: 13, fontWeight: "700" },
  timeColumns: { flexDirection: "row", gap: 14, minHeight: 220, maxHeight: 330 },
  timeColumn: { flex: 1, gap: 7 },
  columnLabel: { color: palette.muted, fontFamily, fontSize: 11, fontWeight: "800", textAlign: "center" },
  timeScroll: { flex: 1, borderWidth: 1, borderColor: "#343D2C", borderRadius: 14, backgroundColor: "#111610" },
  timeOptions: { padding: 6, gap: 4 },
  timeOption: { minHeight: 36, alignItems: "center", justifyContent: "center", borderRadius: 9 },
  selectedTimeOption: { backgroundColor: palette.violet },
  timeOptionText: { color: palette.ink, fontFamily, fontSize: 15, fontWeight: "700" },
  selectedTimeText: { color: "#fff" },
  confirmButton: { minHeight: 46, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: palette.blue, backgroundImage: "linear-gradient(115deg, #8FA653, #687D36)" },
  confirmText: { color: "#fff", fontFamily, fontSize: 15, fontWeight: "800" },
  cancelButton: { alignSelf: "center", padding: 6 },
  cancelText: { color: palette.muted, fontFamily, fontSize: 14, fontWeight: "700" },
});
