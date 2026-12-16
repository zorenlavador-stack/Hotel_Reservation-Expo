import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RoomCard from '../../components/RoomCard';
import { column, LoadingView, Message, PrimaryButton } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { capitalize } from '../../lib/format';
import { colors, fonts, radius, space, type } from '../../lib/theme';
import { useRooms } from '../../lib/useRooms';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { rooms, loading, error, reload } = useRooms();

  if (loading && rooms.length === 0) return <LoadingView />;

  const [featured, ...others] = rooms;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[column, { padding: space.xl, paddingTop: insets.top + space.lg }]}
    >
      <Text style={type.support}>Welcome back,</Text>
      <Text accessibilityRole="header" style={type.screen}>{user?.name?.split(' ')[0]}</Text>

      {featured && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View featured ${featured.room_type} room`}
          onPress={() => router.push({ pathname: '/rooms/[id]', params: { id: String(featured.id) } })}
          style={s.arch}
        >
          <Image source={{ uri: featured.image_url }} style={StyleSheet.absoluteFill} />
          <View style={s.shade}>
            <Text style={s.heroTitle}>{capitalize(featured.room_type)} Room</Text>
            <Text style={s.heroSub}>Room {featured.room_number}</Text>
          </View>
        </Pressable>
      )}

      <Text style={[s.intro, !featured && { marginTop: space.xl }]}>
        Find your room, pick your dates, and keep every booking in one place.
      </Text>
      <PrimaryButton label="Explore Rooms" onPress={() => router.push('/rooms')} />

      <Pressable accessibilityRole="button" onPress={() => router.push('/reservations')} style={s.shortcut}>
        <Ionicons name="calendar-outline" size={22} color={colors.navy} />
        <View style={{ flex: 1 }}>
          <Text style={[type.body, { fontWeight: '700' }]}>My bookings</Text>
          <Text style={type.support}>Dates, balance and status</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.navy} />
      </Pressable>

      <Message text={error} />
      {!!error && <PrimaryButton label="Try again" variant="outline" onPress={reload} />}

      {others.length > 0 && (
        <>
          <Text style={[type.section, { marginBottom: space.md }]}>More rooms</Text>
          {others.slice(0, 3).map((room) => <RoomCard key={room.id} room={room} />)}
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  arch: {
    height: 360, marginTop: space.lg, overflow: 'hidden', justifyContent: 'flex-end',
    backgroundColor: colors.navy, borderTopLeftRadius: 180, borderTopRightRadius: 180,
    borderBottomLeftRadius: radius.md, borderBottomRightRadius: radius.md,
  },
  shade: { backgroundColor: 'rgba(20,33,61,0.72)', padding: space.lg, alignItems: 'center' },
  heroTitle: { fontFamily: fonts.display, fontSize: 24, color: colors.white },
  heroSub: { color: '#d8dde8', fontSize: 13, marginTop: 2 },
  intro: {
    fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 26, color: colors.navy,
    textAlign: 'center', marginVertical: space.lg,
  },
  shortcut: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.lightBlue,
    borderRadius: radius.md, padding: space.lg, marginVertical: space.xl,
  },
});
