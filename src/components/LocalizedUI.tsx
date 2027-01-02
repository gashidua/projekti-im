import { Children, type ComponentProps } from 'react';
import { Pressable, Text, TextInput } from 'react-native';
import { useLanguage } from '@/lib/language';

// Translate interface text at the point where it is rendered. User input stays unchanged.
export function LocalizedText({ children, raw = false, ...props }: ComponentProps<typeof Text> & { raw?: boolean }) {
  const { t } = useLanguage();
  return <Text {...props}>{raw ? children : Children.map(children, child => typeof child === 'string' ? t(child) : child)}</Text>;
}

export function LocalizedTextInput({ placeholder, accessibilityLabel, ...props }: ComponentProps<typeof TextInput>) {
  const { t } = useLanguage();
  return <TextInput {...props} placeholder={placeholder ? t(placeholder) : placeholder}
    accessibilityLabel={accessibilityLabel ? t(accessibilityLabel) : accessibilityLabel} />;
}

export function LocalizedPressable({ accessibilityLabel, ...props }: ComponentProps<typeof Pressable>) {
  const { t } = useLanguage();
  return <Pressable {...props} accessibilityLabel={accessibilityLabel ? t(accessibilityLabel) : accessibilityLabel} />;
}
