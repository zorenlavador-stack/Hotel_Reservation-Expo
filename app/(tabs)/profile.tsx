import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppHeader, Card, ConfirmDialog, IconName, PrimaryButton, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, fonts, space, type } from '../../lib/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [asking, setAsking] = useState(false);

  const info: [IconName, string, string][] = [
    ['mail-outline', 'Email', user?.email ?? ''],
    ['call-outline', 'Phone', user?.phone ?? 'Not saved'],
    ['location-outline', 'Address', user?.address ?? 'Not saved'],
  ];

  return (
    <Screen>
      <AppHeader title="Profile" />
      <View style={s.id}>
        <View style={s.avatar}>
          <Text style={s.initial}>{user?.name?.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[type.section, { color: colors.white }]}>{user?.name}</Text>
          <Text style={s.role}>{user?.role === 'admin' ? 'Administrator' : 'Guest'}</Text>
        </View>
      </View>

      <Card>
        {info.map(([icon, label, value]) => (
          <View key={label} style={s.row}>
            <Ionicons name={icon} size={20} color={colors.goldText} />
            <View style={{ flex: 1 }}>
              <Text style={type.label}>{label}</Text>
              <Text style={type.body}>{value}</Text>
            </View>
          </View>
        ))}
      </Card>

      <PrimaryButton label="My bookings" variant="navy" onPress={() => router.push('/reservations')} style={{ marginTop: space.xl }} />
      <PrimaryButton label="Log out" variant="outline" onPress={() => setAsking(true)} style={{ marginTop: space.md }} />

      <ConfirmDialog
        visible={asking} title="Log out?" text="You will need to log in again to see your bookings."
        confirmLabel="Log out" cancelLabel="Stay signed in"
        onConfirm={() => { setAsking(false); logout(); }} onCancel={() => setAsking(false)}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  id: {
    flexDirection: 'row', alignItems: 'center', gap: space.lg, backgroundColor: colors.navy,
    borderRadius: 16, padding: space.xl, marginBottom: space.lg,
  },
  avatar: {
    width: 56, height: 68, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center',
  },
  initial: { fontFamily: fonts.display, fontSize: 26, color: colors.navy },
  role: { color: '#b9c0d0', fontSize: 13 },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'center', paddingVertical: space.sm },
});
