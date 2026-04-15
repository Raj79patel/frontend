import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { jwtDecode } from "jwt-decode";
import { getToken, removeToken } from '../utils/storage';
import { Colors } from '../constants/color';

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const protectRoute = async () => {
      try {
        const token = await getToken();

        const currentGroup = segments?.[0] || null;
        const isRoot = segments.length === 0;

        console.log("📍 Segments:", segments);

        // 🔴 NOT LOGGED IN
        if (!token) {
          const isProtected =
            typeof currentGroup === 'string' &&
            currentGroup.startsWith('(') &&
            currentGroup !== '(auth)';

          if (isProtected) {
            setIsReady(true);
            router.replace('/');
            return;
          }

          setIsReady(true);
          return;
        }

        // 🟢 TOKEN EXISTS
        const user = jwtDecode(token);
        const role = user?.role?.toLowerCase();

        const roleRoutes = {
          admin: '/(admin)/dashboard',
          hod: '/(hod)/dashboard',
          student: '/(student)/dashboard',
          teacher: '/(teacher)/dashboard',
          parent: '/(parent)/dashboard',
        };

        const targetRoute = roleRoutes[role];
        const targetGroup = `(${role})`;

        // ⏰ TOKEN EXPIRY
        const currentTime = Date.now() / 1000;
        if (user.exp < currentTime) {
          await removeToken();
          setIsReady(true);
          router.replace('/');
          return;
        }

        // 🟢 ROOT / AUTH → REDIRECT
        if (isRoot || currentGroup === '(auth)') {
          if (targetRoute) {
            setIsReady(true);
            router.replace(targetRoute);
            return;
          }
        }

        // 🚫 WRONG GROUP ACCESS
        if (currentGroup !== targetGroup) {
          if (targetRoute) {
            setIsReady(true);
            router.replace(targetRoute);
            return;
          }
        }

        // ✅ OK
        setIsReady(true);

      } catch (error) {
        console.log("❌ Layout Error:", error);
        await removeToken();
        setIsReady(true);
        router.replace('/');
      }
    };

    protectRoute();
  }, [segments]);

  // 🔄 LOADING SCREEN
  if (!isReady) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background
      }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      
      <Stack.Screen name="(hod)" />
      <Stack.Screen name="(teacher)" />
      <Stack.Screen name="(student)" />
      <Stack.Screen name="(parent)" /> */}
      <Stack.Screen name="(hod)" />
      <Stack.Screen name="(teacher)" />
      <Stack.Screen name="(student)" />
      <Stack.Screen name="(parent)" />
      <Stack.Screen name="(admin)" />
    </Stack>
  );
}