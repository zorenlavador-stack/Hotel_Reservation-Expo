import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { AppHeader, LoadingView, PrimaryButton, Row, Screen, StatusBadge } from '../../components/ui';
import { api, errorMessage } from '../../lib/api';
import { capitalize, money } from '../../lib/format';
import { colors, radius, space, type } from '../../lib/theme';
import { Room } from '../../lib/types';

export default function RoomDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<{ data: Room }>(`/rooms/${id}`)
      .then((res) => setRoom(res.data))
      .catch((e) => setError(errorMessage(e)));
  }, [id]);

  if (!room) {
    if (!error) return <LoadingView />;
    return <Screen><AppHeader back title="Room" subtitle={error} /></Screen>;
  }

  return (
    <Screen
      footer={
        <PrimaryButton
          label="Book This Room"
          onPress={() => router.push({ pathname: '/reserve/[id]', params: { id: String(room.id) } })}
        />
      }
    >
      <AppHeader back title={`${capitalize(room.room_type)} Room`} subtitle={`Room ${room.room_number}`} />
      <Image source={{ uri: room.image_url }} style={s.image} />
      {!!room.status && <StatusBadge status={room.status} />}
      <Text style={[type.body, { marginVertical: space.lg }]}>{room.description}</Text>
      <View style={s.price}>
        <Row label="Price per night" value={money(room.price_per_night)} strong />
      </View>
      <Text style={[type.support, { marginTop: space.md }]}>
        Availability is checked again when you confirm your dates.
      </Text>
    </Screen>
  );
}

const s = StyleSheet.create({
  image: {
    width: '100%', aspectRatio: 4 / 5, maxHeight: 420, backgroundColor: colors.lightBlue, marginBottom: space.lg,
    borderTopLeftRadius: 180, borderTopRightRadius: 180,
    borderBottomLeftRadius: radius.md, borderBottomRightRadius: radius.md,
  },
  price: { backgroundColor: colors.lightBlue, borderRadius: radius.md, padding: space.lg },
});
