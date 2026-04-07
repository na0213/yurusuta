import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { Button } from '@/components/ui';
import { SproutIcon, LockIcon } from '@/components/icons';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  const handleStart = () => {
    router.push('/onboarding/profile');
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.iconContainer}>
          <SproutIcon width={60} height={60} color={Colors.green} />
        </View>

        <Text style={styles.title}>ようこそ、ゆるスタへ</Text>

        <Text style={styles.body}>
          {'やりたいことはあるのに、続かない。\nそんな自分を責めてしまう。\n\nゆるスタは、\n「がんばりすぎない自己実現」の\nアプリです。\n\n完璧じゃなくていい。\nゼロじゃなければ、それでいい。'}
        </Text>

        <View style={styles.privacyRow}>
          <LockIcon width={12} height={12} color={Colors.primary} />
          <Text style={styles.privacyText}>
            あなたの記録は端末内に保存されます。外部に共有されることはありません
          </Text>
        </View>

        <Button
          label="自分だけの地図を描いてみる"
          onPress={handleStart}
          variant="primary"
          fullWidth
        />

        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>スキップ →</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
    gap: 24,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.greenLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.primaryDark,
    textAlign: 'center',
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 22,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  privacyText: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Colors.primary,
    flex: 1,
    lineHeight: 16,
  },
  skipButton: {
    paddingVertical: 8,
  },
  skipText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
  },
});
