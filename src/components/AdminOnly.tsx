import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { LocalizedText as Text } from '@/components/LocalizedUI';
import { Action, palette, ui } from '@/components/design';
import { useAccount } from '@/lib/account';

export function AdminOnly({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAccount();
  if (isAdmin) return children;

  return <View style={[ui.page, styles.screen]}>
    {loading ? <ActivityIndicator color={palette.blue} /> : <View style={[ui.panel, styles.panel]}>
      <Text style={ui.title}>Qasja e administratorit</Text>
      <Text style={ui.body}>{user ? 'Kjo faqe është për administratorët.' : 'Hyr me llogarinë e administratorit për të vazhduar.'}</Text>
      <Action onPress={() => router.replace(user ? '/eventet' : '/hyrja')}>
        {user ? 'Shiko eventet' : 'Hyr në llogari'}
      </Action>
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  screen: { width: '100%', maxWidth: 660, alignSelf: 'center', padding: 22 },
  panel: { gap: 16 },
});
