import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import StayTicket from '../../components/StayTicket';
import {
  AppHeader, Card, ConfirmDialog, LoadingView, Message, PrimaryButton, Row, Screen, StatusBadge,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { api, ApiError, errorMessage } from '../../lib/api';
import { capitalize, money, shortDate } from '../../lib/format';
import { space, type } from '../../lib/theme';
import { useReservation } from '../../lib/useReservation';

export default function BookingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { reservation: r, loading, error, reload } = useReservation(id);

  const [asking, setAsking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [notice, setNotice] = useState('');
  const busy = useRef(false);

  if (loading) return <LoadingView />;
  if (!r) {
    return <Screen><AppHeader back title="Reservation" /><Message text={error || 'Reservation not found.'} /></Screen>;
  }

  const cancel = async () => {
    if (busy.current) return;
    busy.current = true;
    setCancelling(true);
    setCancelError('');
    try {
      const res = await api<{ message: string }>(`/reservations/${r.id}/cancel`, { method: 'POST' });
      setNotice(res.message);
      setAsking(false);
      await reload();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setNotice(e.message); // already cancelled: just refresh
        setAsking(false);
        await reload();
      } else {
        setCancelError(errorMessage(e));
      }
    } finally {
      setCancelling(false);
      busy.current = false;
    }
  };

  const canPay = r.status !== 'cancelled' && r.balance > 0 && (!r.user || r.user.id === user?.id);

  return (
    <Screen
      footer={
        canPay ? (
          <PrimaryButton
            label={`Pay ${money(r.balance)}`}
            onPress={() => router.push({ pathname: '/payment/[id]', params: { id: String(r.id) } })}
          />
        ) : undefined
      }
    >
      <AppHeader
        back title={`${capitalize(r.room.room_type)} Room ${r.room.room_number}`} subtitle={`Reference #${r.id}`}
      />
      <Message kind="info" text={notice} />
      <Message text={error} />
      <View style={{ marginBottom: space.md }}><StatusBadge status={r.status} /></View>

      <StayTicket checkIn={r.check_in} checkOut={r.check_out}>
        {r.user && <Row label="Guest" value={r.user.name} />}
        {r.services.length === 0 && <Row label="Services" value="None" />}
        {r.services.map((x) => (
          <Row key={x.id} label={`${x.name} × ${x.quantity}`} value={money(x.price)} />
        ))}
      </StayTicket>

      <Card style={{ marginTop: space.lg }}>
        <Row label="Total" value={money(r.total_amount)} />
        <Row label="Amount paid" value={money(r.amount_paid)} />
        <Row label="Balance" value={money(r.balance)} strong />
      </Card>

      {r.payments?.length > 0 && (
        <>
          <Text style={[type.section, { marginTop: space.xl, marginBottom: space.sm }]}>Payments</Text>
          <Card>
            {r.payments.map((p) => (
              <Row
                key={p.id}
                label={[
                  p.payment_method === 'gcash' ? 'GCash' : capitalize(p.payment_method),
                  capitalize(p.status),
                  p.created_at ? shortDate(p.created_at) : '',
                ].filter(Boolean).join(' · ')}
                value={money(p.amount)}
              />
            ))}
          </Card>
        </>
      )}

      {r.can_cancel && (
        <PrimaryButton
          label="Cancel reservation" variant="outline" style={{ marginTop: space.xl }}
          onPress={() => { setCancelError(''); setAsking(true); }}
        />
      )}

      <ConfirmDialog
        visible={asking}
        title="Cancel this reservation?"
        text={
          'The room becomes available again for those dates. ' +
          (r.amount_paid > 0
            ? `Payments of ${money(r.amount_paid)} will be marked as refunded (demo).`
            : 'No payment has been made yet.')
        }
        confirmLabel="Yes, cancel it"
        cancelLabel="Keep reservation"
        loading={cancelling}
        error={cancelError}
        onConfirm={cancel}
        onCancel={() => setAsking(false)}
      />
    </Screen>
  );
}
