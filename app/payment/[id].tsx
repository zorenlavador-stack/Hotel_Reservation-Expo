import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { AppHeader, Card, Chip, FormInput, LoadingView, Message, PrimaryButton, Row, Screen } from '../../components/ui';
import { api, errorMessage } from '../../lib/api';
import { capitalize, money, newKey, shortDate } from '../../lib/format';
import { space, type } from '../../lib/theme';
import { useReservation } from '../../lib/useReservation';

const METHODS = [
  { label: 'Cash', value: 'cash' },
  { label: 'Card', value: 'card' },
  { label: 'GCash', value: 'gcash' },
];

export default function PaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { reservation: r, loading, error: loadError } = useReservation(id);

  const [method, setMethod] = useState('');
  const [typed, setTyped] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState('');
  const busy = useRef(false);
  const key = useRef(newKey()); // one key per payment screen

  const back = () =>
    router.canGoBack() ? router.back() : router.replace('/reservations');

  if (loading) return <LoadingView />;
  if (success) {
    return (
      <Screen>
        <AppHeader title="Payment sent" />
        <Message kind="success" text={success} />
        <PrimaryButton label="Back to reservation" onPress={back} />
      </Screen>
    );
  }
  if (!r) {
    return <Screen><AppHeader back title="Payment" /><Message text={loadError || 'Reservation not found.'} /></Screen>;
  }

  const amount = typed ?? r.balance.toFixed(2);

  const pay = async () => {
    if (busy.current) return;
    const value = Number(amount);
    if (!method) return setError('Choose a payment method.');
    if (!isFinite(value) || value < 1) return setError('Enter an amount of at least ₱1.');
    if (value > r.balance) return setError(`The amount is more than the balance of ${money(r.balance)}.`);

    busy.current = true;
    setPaying(true);
    setError('');
    try {
      const res = await api<{ message: string }>(`/reservations/${r.id}/payments`, {
        method: 'POST',
        idempotencyKey: key.current,
        body: { payment_method: method, amount: value },
      });
      setSuccess(res.message); // stay locked: the payment was saved
    } catch (e) {
      setError(errorMessage(e));
      setPaying(false);
      busy.current = false;
    }
  };

  return (
    <Screen footer={<PrimaryButton label="Confirm payment" loading={paying} onPress={pay} />}>
      <AppHeader
        back title="Payment"
        subtitle={`${capitalize(r.room.room_type)} Room ${r.room.room_number} · ${shortDate(r.check_in)} to ${shortDate(r.check_out)}`}
      />
      <Card style={{ marginBottom: space.xl }}>
        <Row label="Total" value={money(r.total_amount)} />
        <Row label="Already paid" value={money(r.amount_paid)} />
        <Row label="Balance due" value={money(r.balance)} strong />
      </Card>
      <Message text={error} />
      <Text style={[type.label, { marginBottom: space.sm }]}>Payment method</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.lg }}>
        {METHODS.map((m) => (
          <Chip key={m.value} label={m.label} selected={method === m.value} onPress={() => setMethod(m.value)} />
        ))}
      </View>
      <FormInput label="Amount (₱)" value={amount} onChangeText={setTyped} keyboardType="decimal-pad" maxLength={12} />
      <Message kind="info" text="Demo payment. No real money is charged." />
    </Screen>
  );
}
