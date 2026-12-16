import {
  PlayfairDisplay_500Medium_Italic, PlayfairDisplay_700Bold, useFonts,
} from '@expo-google-fonts/playfair-display';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { colors } from '../lib/theme';

function Gate() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const onAuthScreen = segments[0] === 'login' || segments[0] === 'register';

    if (!user && !onAuthScreen) router.replace('/login'); // not logged in: go to login
    if (user && onAuthScreen) router.replace('/');        // logged in: leave the auth screens
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.navy} />
      </View>
    );
  }

  const onDark = segments[0] === 'login' || segments[0] === 'register';
  return (
    <>
      <StatusBar style={onDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ PlayfairDisplay_700Bold, PlayfairDisplay_500Medium_Italic });
  if (!fontsLoaded && !fontError) return null;

  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
