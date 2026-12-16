import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StayTicket from '../../components/StayTicket';
import SummaryCards from '../../components/SummaryCards';
import { AppHeader, column, EmptyState, LoadingView, Message, StatusBadge } from '../../components/ui';
import { api, errorMessage } from '../../lib/api';
import { capitalize, money } from '../../lib/format';
import { colors, space, type } from '../../lib/theme';
import { Reservation } from '../../lib/types';

export default function BookingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: Reservation[] }>('/reservations');
      setReservations(res.data);
      setError('');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Reload when the tab opens, then every 15 seconds
  useFocusEffect(
    useCallback(() => {
      load();
      const timer = setInterval(load, 15000);
      return () => clearInterval(timer);
    }, [load]),
  );

  if (loading) return <LoadingView />;

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[column, { padding: space.xl, paddingTop: insets.top + space.lg }]}
      data={reservations}
      keyExtractor={(r) => String(r.id)}
      refreshing={refreshing}
      onRefresh={() => { setRefreshing(true); load(); }}
      ListHeaderComponent={
        <View style={{ marginBottom: space.lg }}>
          <AppHeader title="My Bookings" />
          <SummaryCards />
          <Message text={error} />
        </View>
      }
      ListEmptyComponent={
        error ? undefined : (
          <EmptyState
            icon="calendar-outline" title="No bookings yet" text="Your reservations will appear here."
            action="Explore Rooms" onAction={() => router.push('/rooms')}
          />
        )
      }
      renderItem={({ item: r }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open reservation ${r.id}`}
          onPress={() => router.push({ pathname: '/booking/[id]', params: { id: String(r.id) } })}
          style={({ pressed }) => [{ marginBottom: space.lg }, pressed && { opacity: 0.85 }]}
        >
          <StayTicket checkIn={r.check_in} checkOut={r.check_out}>
            <View style={s.line}>
              <Text style={[type.card, { flex: 1 }]}>
                {capitalize(r.room.room_type)} Room {r.room.room_number}
              </Text>
              <StatusBadge status={r.status} />
            </View>
            <Text style={type.support}>
              Ref #{r.id}{r.user ? ` · ${r.user.name}` : ''}
            </Text>
            <View style={[s.line, { marginTop: space.sm }]}>
              <Text style={[type.body, { flex: 1 }]}>{money(r.total_amount)}</Text>
              {r.status !== 'cancelled' && (
                <Text style={[s.due, r.balance <= 0 && { color: colors.success }]}>
                  {r.balance > 0 ? `${money(r.balance)} due` : 'Paid in full'}
                </Text>
              )}
            </View>
          </StayTicket>
        </Pressable>
      )}
    />
  );
}

const s = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  due: { fontSize: 14, fontWeight: '700', color: colors.goldText },
});
