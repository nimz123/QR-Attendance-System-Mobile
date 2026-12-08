import { SymbolView } from 'expo-symbols';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { Colors, Fonts, Radius } from '@/constants/theme';

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.heading}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'warning';
  disabled?: boolean;
  loading?: boolean;
  /** Text shown next to the spinner while loading. */
  loadingLabel?: string;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  loadingLabel,
}: ButtonProps) {
  const background = {
    primary: Colors.primary,
    secondary: Colors.field,
    warning: Colors.warning,
  }[variant];
  const color = { primary: Colors.white, secondary: Colors.text, warning: Colors.card }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: background,
          borderColor: variant === 'secondary' ? Colors.fieldBorder : background,
        },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {loading ? <ActivityIndicator color={color} /> : null}
      <Text style={[styles.buttonText, { color }]}>{loading ? (loadingLabel ?? label) : label}</Text>
    </Pressable>
  );
}

type FieldProps = TextInputProps & { label: string; password?: boolean };

export function TextField({ label, password, ...input }: FieldProps) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, focused && styles.focused]}>
        <TextInput
          accessibilityLabel={label}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={Colors.disabled}
          {...input}
          secureTextEntry={password && !visible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Hide password' : 'Show password'}
            onPress={() => setVisible((v) => !v)}
            hitSlop={12}>
            <SymbolView
              name={
                visible
                  ? { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' }
                  : { ios: 'eye', android: 'visibility', web: 'visibility' }
              }
              tintColor={Colors.muted}
              size={28}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function Message({
  kind,
  children,
}: {
  kind: 'error' | 'success' | 'warning' | 'info';
  children: ReactNode;
}) {
  const color = {
    error: Colors.error,
    success: Colors.success,
    warning: Colors.warning,
    info: Colors.accent,
  }[kind];
  return (
    <View style={[styles.message, { borderColor: color }]} accessibilityLiveRegion="polite">
      <Text style={[styles.messageText, { color }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderColor: Colors.divider,
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: 20,
    gap: 16,
  },
  heading: { alignItems: 'center', gap: 6 },
  title: { fontFamily: Fonts.heading, fontSize: 28, color: Colors.text, textAlign: 'center' },
  subtitle: { fontFamily: Fonts.body, fontSize: 16, color: Colors.muted, textAlign: 'center' },
  label: { fontFamily: Fonts.bold, fontSize: 14, letterSpacing: 0.4, color: Colors.text },
  group: { gap: 8 },
  button: {
    minHeight: 64,
    borderRadius: Radius.field,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontFamily: Fonts.bold, fontSize: 18, textAlign: 'center' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.45 },
  field: {
    minHeight: 64,
    backgroundColor: Colors.field,
    borderColor: Colors.fieldBorder,
    borderRadius: Radius.field,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  focused: { borderColor: Colors.focus },
  input: {
    flex: 1,
    fontFamily: Fonts.semiBold,
    fontSize: 19,
    color: Colors.text,
    paddingVertical: 14,
  },
  message: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderRadius: Radius.field,
    padding: 14,
  },
  messageText: { fontFamily: Fonts.semiBold, fontSize: 16, textAlign: 'center' },
});
