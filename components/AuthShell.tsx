import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, space, type } from '../lib/theme';

/** Navy hotel entrance with three arched windows, and the form on a light sheet. */
export default function AuthShell({
  title, subtitle, children,
}: { title: string; subtitle: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View style={[s.hero, { paddingTop: insets.top + space.xl }]}>
          <Text style={s.logo}>
            GRAND<Text style={{ color: colors.gold }}>STAY.</Text>
          </Text>
          <View style={s.arches} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {[88, 124, 88].map((h, i) => (
              <View key={i} style={[s.arch, { height: h }]}>
                <View style={[s.glow, { height: h * 0.55 }]} />
              </View>
            ))}
          </View>
        </View>
        <View style={[s.sheet, { paddingBottom: insets.bottom + space.xl }]}>
          <View style={s.inner}>
            <Text accessibilityRole="header" style={type.screen}>{title}</Text>
            <Text style={[type.support, { marginTop: space.xs, marginBottom: space.xl }]}>{subtitle}</Text>
            {children}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.navy },
  hero: { alignItems: 'center' },
  logo: { fontFamily: fonts.display, fontSize: 24, color: colors.white, letterSpacing: 2 },
  arches: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md, marginTop: space.xl },
  arch: {
    width: 68, borderWidth: 1.5, borderBottomWidth: 0, borderColor: colors.gold,
    borderTopLeftRadius: 34, borderTopRightRadius: 34, justifyContent: 'flex-end', padding: 6, paddingBottom: 0,
  },
  glow: { backgroundColor: 'rgba(212,160,23,0.22)', borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  sheet: {
    flexGrow: 1, backgroundColor: colors.bg, padding: space.xl,
    borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
  },
  inner: { width: '100%', maxWidth: 420, alignSelf: 'center' },
});
