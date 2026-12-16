import { useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import RoomCard from '../../components/RoomCard';
import { AppHeader, Chip, column, EmptyState, FormInput, Message } from '../../components/ui';
import { colors, space } from '../../lib/theme';
import { useRooms } from '../../lib/useRooms';

const TYPES = [
  { label: 'All', value: '' },
  { label: 'Standard', value: 'standard' },
  { label: 'Deluxe', value: 'deluxe' },
  { label: 'Luxury', value: 'luxury' },
];

export default function RoomsScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [roomType, setRoomType] = useState('');
  const { rooms, loading, error, reload } = useRooms(search, roomType);

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[column, { padding: space.xl, paddingTop: insets.top + space.lg }]}
      keyboardShouldPersistTaps="handled"
      data={rooms}
      keyExtractor={(room) => String(room.id)}
      renderItem={({ item }) => <RoomCard room={item} />}
      refreshing={false}
      onRefresh={reload}
      ListHeaderComponent={
        <View style={{ marginBottom: space.lg }}>
          <AppHeader title="Explore Rooms" />
          <FormInput
            label="Search" icon="search" value={search} onChangeText={setSearch}
            placeholder="Room number or type" maxLength={50} autoCapitalize="none" autoCorrect={false}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {TYPES.map((t) => (
              <Chip key={t.value} label={t.label} selected={roomType === t.value} onPress={() => setRoomType(t.value)} />
            ))}
          </View>
          {loading && <ActivityIndicator color={colors.navy} style={{ marginTop: space.md }} />}
          <View style={{ marginTop: space.md }}><Message text={error} /></View>
        </View>
      }
      ListEmptyComponent={
        !loading && !error ? (
          <EmptyState icon="bed-outline" title="No rooms found" text="Try another search or room type." />
        ) : undefined
      }
    />
  );
}
