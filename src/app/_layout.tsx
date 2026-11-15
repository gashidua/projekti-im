import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { palette } from "@/components/design";

export default function RootLayout() {
  return <SafeAreaView style={{ flex: 1, backgroundColor: palette.paper }} edges={["top", "bottom"]}>
    <Stack screenOptions={{ headerStyle: { backgroundColor: palette.paper }, headerTintColor: palette.ink, headerShadowVisible: false, headerBackTitle: "Kthehu", contentStyle: { backgroundColor: palette.paper } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="hyrja" options={{ title: "Llogaria ime" }} />
      <Stack.Screen name="event/[id]" options={{ title: "Detajet e eventit" }} />
    </Stack>
  </SafeAreaView>;
}
