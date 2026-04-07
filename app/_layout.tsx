import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { initDatabase } from '@/db/schema';
import { useUserStore } from '@/store/useUserStore';
import { useMandalaStore } from '@/store/useMandalaStore';
import { useChallengeStore } from '@/store/useChallengeStore';
import { useGardenStore } from '@/store/useGardenStore';
import { useLogStore } from '@/store/useLogStore';
import { AchievementProvider } from '@/contexts/AchievementContext';

// Initialize database synchronously at module load time
initDatabase();

export default function RootLayout() {
  const loadUser = useUserStore((s) => s.loadUser);
  const loadMandala = useMandalaStore((s) => s.loadMandala);
  const loadToday = useChallengeStore((s) => s.loadToday);
  const loadGarden = useGardenStore((s) => s.loadGarden);
  const loadLogs = useLogStore((s) => s.loadLogs);

  useEffect(() => {
    // Load all stores from SQLite on startup
    loadUser();
    loadMandala();
    loadGarden();
    loadToday();
    loadLogs();
  }, [loadUser, loadMandala, loadGarden, loadToday, loadLogs]);

  return (
    <AchievementProvider>
      <View style={styles.container}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="work" options={{ headerShown: false }} />
          <Stack.Screen name="review" options={{ headerShown: false }} />
          <Stack.Screen name="category" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ headerShown: false }} />
          <Stack.Screen name="dev" options={{ headerShown: false }} />
        </Stack>
      </View>
    </AchievementProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
