import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '../lib/api';
import { colors } from '../lib/theme';

type Summary = {
  is_admin: boolean;
  total: number;
  upcoming: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  total_paid: number;
  balance_due: number;
  rooms?: number;
  users?: number;
};

const money = (n: number) => '₱' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });

export default function SummaryCards() {
  const [s, setS] = useState<Summary | null>(null);

  // Loads when the tab opens, then again every 15 seconds while it stays open
  useFocusEffect(
    useCallback(() => {
      let alive = true;

      const load = async () => {
        try {
          const res = await api<{ data: Summary }>('/summary');
          if (alive) setS(res.data);
        } catch {
          // keep showing the last numbers if one refresh fails
        }
      };

      load();
      const timer = setInterval(load, 15000);

      return () => {
        alive = false;
        clearInterval(timer);
      };
    }, [])
  );

  if (!s) return null;

  const cards = [
    { label: s.is_admin ? 'All reservations' : 'My reservations', value: String(s.total) },
    { label: 'Upcoming stays', value: String(s.upcoming) },
    { label: 'Total paid', value: money(s.total_paid) },
    { label: 'Balance due', value: money(s.balance_due), accent: true },
    ...(s.is_admin ? [{ label: 'Rooms', value: String(s.rooms ?? 0) }, { label: 'Guests', value: String(s.users ?? 0) }] : []),
  ];

  return (
    <View style={styles.grid}>
      {cards.map((c) => (
        <View key={c.label} style={[styles.card, c.accent && styles.cardAccent]}>
          <Text style={styles.label}>{c.label}</Text>
          <Text style={styles.value}>{c.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  card: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: colors.navy,
  },
  cardAccent: { borderLeftColor: colors.gold },
  label: { fontSize: 12, color: colors.muted },
  value: { fontSize: 22, fontWeight: 'bold', color: colors.text, marginTop: 4 },
});