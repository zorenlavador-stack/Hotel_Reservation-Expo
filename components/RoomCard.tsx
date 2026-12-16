import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { capitalize, shortMoney } from '../lib/format';
import { colors, fonts, radius, shadow, space, type } from '../lib/theme';
import { Room } from '../lib/types';
import { StatusBadge } from './ui';

export default function RoomCard({ room }: { room: Room }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${room.room_type} room ${room.room_number}`}
      onPress={() => router.push({ pathname: '/rooms/[id]', params: { id: String(room.id) } })}
      style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }]}
    >
      <View>
        <Image source={{ uri: room.image_url }} style={s.image} />
        <View style={s.price}>
          <Text style={s.priceText}>{shortMoney(room.price_per_night)}</Text>
          <Text style={s.night}> / night</Text>
        </View>
      </View>
      <View style={s.body}>
        <View style={s.line}>
          <Text style={[type.card, { flex: 1 }]}>{capitalize(room.room_type)} Room</Text>
          {!!room.status && <StatusBadge status={room.status} />}
        </View>
        <Text style={type.support} numberOfLines={2}>
          Room {room.room_number} · {room.description}
        </Text>
        <View style={[s.line, { marginTop: space.md }]}>
          <Text style={s.link}>View details</Text>
          <Ionicons name="arrow-forward" size={16} color={colors.goldText} />
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.md, marginBottom: space.xl, ...shadow },
  image: {
    width: '100%', aspectRatio: 16 / 10, backgroundColor: colors.lightBlue,
    borderTopLeftRadius: radius.md, borderTopRightRadius: radius.md,
  },
  price: {
    position: 'absolute', left: 0, bottom: 0, flexDirection: 'row', alignItems: 'baseline',
    backgroundColor: colors.white, paddingVertical: space.sm, paddingHorizontal: space.lg,
    borderTopRightRadius: radius.md,
  },
  priceText: { fontFamily: fonts.display, fontSize: 19, color: colors.navy },
  night: { fontSize: 12, color: colors.muted },
  body: { padding: space.lg, gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  link: { fontSize: 14, fontWeight: '700', color: colors.goldText },
});
