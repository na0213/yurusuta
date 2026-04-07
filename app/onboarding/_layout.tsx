import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="mandala-center" />
      <Stack.Screen name="mandala-categories" />
      <Stack.Screen name="mandala-actions" />
      <Stack.Screen name="mandala-complete" />
      <Stack.Screen name="theme-select" />
    </Stack>
  );
}
