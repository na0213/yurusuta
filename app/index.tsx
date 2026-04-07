import { Redirect } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { useUserStore } from '@/store/useUserStore';

export default function IndexScreen() {
  const hasLoadedUser = useUserStore((s) => s.hasLoadedUser);
  const isOnboardingComplete = useUserStore((s) => s.isOnboardingComplete);

  if (!hasLoadedUser) {
    return <View style={styles.container} />;
  }

  if (!isOnboardingComplete) {
    return <Redirect href="/onboarding/welcome" />;
  }

  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
