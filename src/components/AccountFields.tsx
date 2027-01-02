import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LocalizedText as Text, LocalizedTextInput as TextInput, LocalizedPressable as Pressable } from '@/components/LocalizedUI';
import { SymbolView } from 'expo-symbols';
import { fontFamily, palette, ui } from '@/components/design';

type FieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  disabled: boolean;
};

export function EmailField({ value, onChangeText, disabled, autoComplete = 'email' }: FieldProps & { autoComplete?: 'email' | 'off' }) {
  return <View style={styles.field}>
    <Text style={styles.label}>Email-i</Text>
    <TextInput
      accessibilityLabel="Email-i"
      placeholder="emri@shembull.com"
      placeholderTextColor={palette.muted}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete={autoComplete}
      keyboardType="email-address"
      maxLength={254}
      value={value}
      onChangeText={onChangeText}
      editable={!disabled}
      style={ui.input}
    />
  </View>;
}

type PasswordProps = FieldProps & {
  label: string;
  autoComplete: 'current-password' | 'new-password' | 'off';
  onSubmitEditing?: () => void;
};

export function PasswordField({ label, value, onChangeText, disabled, autoComplete, onSubmitEditing }: PasswordProps) {
  const [visible, setVisible] = useState(false);

  return <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <View style={[ui.input, styles.passwordField]}>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={autoComplete}
        secureTextEntry={!visible}
        value={value}
        onChangeText={onChangeText}
        editable={!disabled}
        onSubmitEditing={onSubmitEditing}
        style={styles.passwordInput}
      />
      <Pressable accessibilityRole="button" accessibilityLabel={`${label} · ${visible ? 'Fshih' : 'Shfaq'}`} accessibilityState={{ selected: visible }} onPress={() => setVisible(!visible)} style={styles.toggle}>
        <SymbolView name={{ ios: visible ? 'eye.slash' : 'eye', android: visible ? 'visibility_off' : 'visibility', web: visible ? 'visibility_off' : 'visibility' }} tintColor={palette.muted} size={22} />
      </Pressable>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  field: { gap: 7 },
  label: { color: palette.ink, fontFamily, fontSize: 13, fontWeight: '600' },
  passwordField: { flexDirection: 'row', alignItems: 'center', paddingVertical: 0, paddingRight: 4 },
  passwordInput: { flex: 1, minWidth: 0, minHeight: 50, paddingVertical: 12, color: palette.ink, fontFamily, fontSize: 15 },
  toggle: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
