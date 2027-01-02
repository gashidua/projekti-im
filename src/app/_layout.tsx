import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { palette } from "@/components/design";
import { AppNavigation } from "@/components/AppNavigation";
import { AccountProvider } from "@/lib/account";
import { FavoritesProvider } from "@/lib/favorites";
import { LanguageProvider, useLanguage } from "@/lib/language";

export default function RootLayout() {
  return <LanguageProvider><AccountProvider><FavoritesProvider><RootNavigator /></FavoritesProvider></AccountProvider></LanguageProvider>;
}

function RootNavigator() {
  const { t } = useLanguage();
  return <SafeAreaView style={{ flex: 1, backgroundColor: palette.paper }} edges={["top", "bottom"]}>
    <AppNavigation />
    <Stack screenOptions={{ headerStyle: { backgroundColor: palette.paper }, headerTintColor: palette.ink, headerShadowVisible: false, headerBackTitle: t("Kthehu"), contentStyle: { backgroundColor: palette.paper } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="hyrja" options={{ title: t("Llogaria ime") }} />
      <Stack.Screen name="event/[id]" options={{ title: t("Detajet e eventit") }} />
      <Stack.Screen name="eventet" options={{ title: t("Eventet"), headerShown: false }} />
      <Stack.Screen name="vendet" options={{ title: t("Vende për vizitë"), headerShown: false }} />
      <Stack.Screen name="vendi/[id]" options={{ title: t("Detajet e vendit") }} />
      <Stack.Screen name="menaxho-vend" options={{ title: t("Menaxho vendin") }} />
      <Stack.Screen name="eventet-e-mia" options={{ title: t("Eventet e mia"), headerShown: false }} />
      <Stack.Screen name="te-preferuarat" options={{ title: t("Të preferuarat"), headerShown: false }} />
      <Stack.Screen name="shto-event" options={{ title: t("Shto event"), headerShown: false }} />
      <Stack.Screen name="profili" options={{ title: t("Profili"), headerShown: false }} />
      <Stack.Screen name="shto-klient" options={{ title: t("Shto klient"), headerShown: false }} />
    </Stack>
  </SafeAreaView>;
}
