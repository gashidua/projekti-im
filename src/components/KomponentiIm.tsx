import { StyleSheet, View } from "react-native";
import { LocalizedText as Text } from '@/components/LocalizedUI';

export default function KomponentiIm() {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Komponenti im</Text>
      <Text style={styles.body}>Ky është komponenti im i parë!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 12,
    backgroundColor: "#191F16",
    borderWidth: 1,
    borderColor: "#343D2C",
    alignItems: "center",
    gap: 6,
  },
  title: { fontSize: 20, fontWeight: "bold", color: "#F5F5F0" },
  body: { color: "#A6AA9D" },
});
