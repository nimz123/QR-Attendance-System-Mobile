import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppName, Colors, Fonts, Footer } from '@/constants/theme';

type Props = {
  children: ReactNode;
  /** Room for two columns on a landscape tablet. */
  wide?: boolean;
};

/** Campus background, app header and footer shared by every screen. */
export function Screen({ children, wide }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <Image
        source={require('@/assets/images/campus-background.jpg')}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      <View style={[StyleSheet.absoluteFill, styles.shade]} />
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: insets.top + 12,
              paddingBottom: insets.bottom + 16,
              paddingLeft: insets.left + 16,
              paddingRight: insets.right + 16,
            },
            wide && styles.wide,
          ]}>
          <View style={styles.header}>
            <Image
              source={require('@/assets/images/ctu-logo.jpg')}
              style={styles.logo}
              accessibilityLabel="CTU logo"
            />
            <Text style={styles.name}>{AppName}</Text>
          </View>
          {children}
          <Text style={styles.footer}>{Footer}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.card },
  fill: { flex: 1 },
  shade: { backgroundColor: '#0d1322b3' },
  content: {
    flexGrow: 1,
    gap: 16,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  wide: { maxWidth: 1200 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 40, height: 40, borderRadius: 20 },
  name: { flex: 1, fontFamily: Fonts.heading, fontSize: 16, color: Colors.white },
  footer: {
    marginTop: 'auto',
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    textAlign: 'center',
  },
});
