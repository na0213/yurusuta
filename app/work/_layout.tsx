import { Stack } from 'expo-router';

export default function WorkLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="self-reset" />
      <Stack.Screen name="done-log" />
      <Stack.Screen name="tomorrow" />
    </Stack>
  );
}
