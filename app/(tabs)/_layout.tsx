import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { IconName } from '../../components/ui';
import { colors } from '../../lib/theme';

const icon = (on: IconName, off: IconName) =>
  ({ focused, color }: { focused: boolean; color: import('react-native').ColorValue }) =>
    <Ionicons name={focused ? on : off} size={22} color={color as string} />;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: '#aab2c5',
        tabBarStyle: { backgroundColor: colors.navy, borderTopWidth: 0 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="rooms" options={{ title: 'Rooms', tabBarIcon: icon('bed', 'bed-outline') }} />
      <Tabs.Screen name="reservations" options={{ title: 'Bookings', tabBarIcon: icon('calendar', 'calendar-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}
