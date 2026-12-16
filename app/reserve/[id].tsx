import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import DateField from '../../components/DateField';
import StayTicket from '../../components/StayTicket';
import { AppHeader, Card, LoadingView, Message, PrimaryButton, Row, Screen } from '../../components/ui';
import { api, errorMessage } from '../../lib/api';
import { addDays, capitalize, money, newKey, nightsBetween, today } from '../../lib/format';
import { colors, radius, space, type } from '../../lib/theme';
import { CreatedReservation, Room, Service } from '../../lib/types';

export default function ReserveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [room, setRoom] = useState<Room | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [checkIn, setCheckIn] = useState(addDays(today(), 1));
  const [checkOut, setCheckOut] = useState(addDays(today(), 2));
  const [selected, setSelected] = useState<number[]>([]);
  const [step, setStep] = useState<'details' | 'review'>('details');

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<CreatedReservation | null>(null);

  const busy = useRef(false); // blocks a second tap before the screen re-renders
  const idempotencyKey = useRef(newKey()); // one key per form

  useEffect(() => {
    (async () => {
      try {
        const [roomRes, serviceRes] = await Promise.all([
          api<{ data: Room }>(`/rooms/${id}`),
          api<{ data: Service[] }>('/services'),
        ]);
        setRoom(roomRes.data);
        setServices(serviceRes.data);
      } catch (e) {
        setLoadError(errorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <LoadingView />;
  if (!room) {
    return <Screen><AppHeader back title="Your Reservation" /><Message text={loadError || 'Room not found.'} /></Screen>;
  }

  // Estimate only. Laravel calculates the real total.
  const nights = nightsBetween(checkIn, checkOut);
  const chosen = services.filter((x) => selected.includes(x.id));
  const servicesTotal = chosen.reduce((sum, x) => sum + x.price, 0);
  const estimate = nights * room.price_per_night + servicesTotal;

  const changeCheckIn = (value: string) => {
    setCheckIn(value);
    if (checkOut <= value) setCheckOut(addDays(value, 1));
  };
  const toggle = (serviceId: number) =>
    setSelected((cur) => (cur.includes(serviceId) ? cur.filter((x) => x !== serviceId) : [...cur, serviceId]));

  const onSubmit = async () => {
    if (busy.current) return;
    busy.current = true;
    setSubmitting(true);
    setError('');
    try {
      const res = await api<{ data: CreatedReservation }>('/reservations', {
        method: 'POST',
        idempotencyKey: idempotencyKey.current,
        body: { room_id: room.id, check_in: checkIn, check_out: checkOut, services: selected },
      });
      setDone(res.data); // stay locked: the reservation was saved
    } catch (e) {
      setError(errorMessage(e));
      setSubmitting(false);
      busy.current = false;
    }
  };

  if (done) {
    return (
      <Screen>
        <AppHeader title="Reservation created" subtitle={`Reference #${done.id}`} />
        <StayTicket checkIn={checkIn} checkOut={checkOut}>
          <Row label="Room" value={`${capitalize(room.room_type)} ${room.room_number}`} />
          <Row label="Status" value={capitalize(done.status)} />
          <Row label="Total" value={money(done.total_amount)} strong />
        </StayTicket>
        <PrimaryButton label="View my bookings" onPress={() => router.replace('/reservations')} style={{ marginTop: space.xl }} />
        <PrimaryButton label="Back to rooms" variant="outline" onPress={() => router.replace('/rooms')} style={{ marginTop: space.md }} />
      </Screen>
    );
  }

  if (step === 'review') {
    return (
      <Screen
        footer={<PrimaryButton label="Confirm Reservation" loading={submitting} onPress={onSubmit} />}
      >
        <AppHeader title="Review your stay" subtitle="Nothing is sent until you confirm." />
        <Message text={error} />
        <StayTicket checkIn={checkIn} checkOut={checkOut}>
          <Row label="Room" value={`${capitalize(room.room_type)} ${room.room_number}`} />
          <Row label={`${nights} × ${money(room.price_per_night)}`} value={money(nights * room.price_per_night)} />
          {chosen.map((x) => <Row key={x.id} label={x.name} value={money(x.price)} />)}
          <Row label="Estimated total" value={money(estimate)} strong />
        </StayTicket>
        <PrimaryButton
          label="Change details" variant="outline" disabled={submitting}
          onPress={() => { setError(''); setStep('details'); }} style={{ marginTop: space.xl }}
        />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Row label="Estimated total" value={money(estimate)} strong />
          <PrimaryButton label="Review Reservation" onPress={() => setStep('review')} />
        </>
      }
    >
      <AppHeader
        back title="Your Reservation"
        subtitle={`${capitalize(room.room_type)} Room ${room.room_number} · ${money(room.price_per_night)} / night`}
      />
      <Card>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <DateField label="Check-in" value={checkIn} min={today()} onChange={changeCheckIn} />
          <DateField label="Check-out" value={checkOut} min={addDays(checkIn, 1)} onChange={setCheckOut} />
        </View>
        <Text style={[type.support, { marginTop: space.md }]}>{nights} {nights === 1 ? 'night' : 'nights'}</Text>
      </Card>

      {services.length > 0 && (
        <>
          <Text style={[type.section, { marginTop: space.xl, marginBottom: space.sm }]}>Add to your stay</Text>
          {services.map((x) => {
            const on = selected.includes(x.id);
            return (
              <Pressable
                key={x.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => toggle(x.id)}
                style={[s.service, on && s.serviceOn]}
              >
                <Ionicons name={on ? 'checkbox' : 'square-outline'} size={22} color={on ? colors.goldText : colors.muted} />
                <View style={{ flex: 1 }}>
                  <Text style={[type.body, { fontWeight: '600' }]}>{x.name}</Text>
                  {!!x.description && <Text style={type.support}>{x.description}</Text>}
                </View>
                <Text style={type.body}>{money(x.price)}</Text>
              </Pressable>
            );
          })}
        </>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  service: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, marginTop: space.sm,
    borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white,
  },
  serviceOn: { borderColor: colors.gold, backgroundColor: '#fffaeb' },
});
