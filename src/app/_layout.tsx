import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { palette } from "@/components/design";
import { AppNavigation } from "@/components/AppNavigation";
import { AccountProvider } from "@/lib/account";
import { FavoritesProvider } from "@/lib/favorites";

export default function RootLayout() {
  return <AccountProvider><FavoritesProvider><SafeAreaView style={{ flex: 1, backgroundColor: palette.paper }} edges={["top", "bottom"]}>
    <AppNavigation />
    <Stack screenOptions={{ headerStyle: { backgroundColor: palette.paper }, headerTintColor: palette.ink, headerShadowVisible: false, headerBackTitle: "Kthehu", contentStyle: { backgroundColor: palette.paper } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="hyrja" options={{ title: "Llogaria ime" }} />
      <Stack.Screen name="event/[id]" options={{ title: "Detajet e eventit" }} />
      <Stack.Screen name="eventet" options={{ title: "Eventet", headerShown: false }} />
      <Stack.Screen name="eventet-e-mia" options={{ title: "Eventet e mia", headerShown: false }} />
      <Stack.Screen name="te-preferuarat" options={{ title: "Të preferuarat", headerShown: false }} />
      <Stack.Screen name="shto-event" options={{ title: "Shto event", headerShown: false }} />
      <Stack.Screen name="profili" options={{ title: "Profili", headerShown: false }} />
      <Stack.Screen name="shto-klient" options={{ title: "Shto klient", headerShown: false }} />
    </Stack>
  </SafeAreaView></FavoritesProvider></AccountProvider>;
}
