import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button, AppTextInput, Chip } from '@/components/ui';
import { useUserStore } from '@/store/useUserStore';
import type { User } from '@/types';

const AGE_RANGES: { label: string; value: User['age_range'] }[] = [
  { label: '〜19歳', value: '~19' },
  { label: '20代', value: '20s' },
  { label: '30代', value: '30s' },
  { label: '40代', value: '40s' },
  { label: '50代以上', value: '50s+' },
];

const CONCERNS = [
  '三日坊主で自己嫌悪',
  'やりたいことが続かない',
  '完璧主義でしんどい',
  '自分を責めすぎる',
  '何から始めればいいかわからない',
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const setProfile = useUserStore((s) => s.setProfile);

  const [nickname, setNickname] = useState('');
  const [ageRange, setAgeRange] = useState<User['age_range'] | null>(null);
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([]);

  const toggleConcern = (concern: string) => {
    setSelectedConcerns((prev) =>
      prev.includes(concern) ? prev.filter((c) => c !== concern) : [...prev, concern]
    );
  };

  const handleNext = () => {
    if (nickname.trim()) {
      setProfile(nickname.trim(), ageRange ?? '20s', selectedConcerns);
    }
    router.push('/onboarding/mandala-center');
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="プロフィール"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>あなたのことを少しだけ</Text>
        <Text style={styles.sub}>あとから変更できます</Text>

        <AppTextInput
          label="ニックネーム"
          placeholder="例：ゆるこ"
          value={nickname}
          onChangeText={setNickname}
          maxLength={20}
        />

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>年齢帯</Text>
          <View style={styles.chips}>
            {AGE_RANGES.map((item) => (
              <Chip
                key={item.value}
                label={item.label}
                active={ageRange === item.value}
                onPress={() => setAgeRange(item.value)}
                color={Colors.primary}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>困りごと（複数選択可）</Text>
          <View style={styles.chips}>
            {CONCERNS.map((concern) => (
              <Chip
                key={concern}
                label={concern}
                active={selectedConcerns.includes(concern)}
                onPress={() => toggleConcern(concern)}
                color={Colors.primary}
              />
            ))}
          </View>
        </View>

        <Button
          label="次へ — 地図を描こう"
          onPress={handleNext}
          variant="primary"
          fullWidth
        />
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
    padding: 20,
    gap: 20,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 15,
    color: Colors.text,
  },
  sub: {
    fontFamily: Fonts.bodyLight,
    fontSize: 11,
    color: Colors.textLight,
    marginTop: -12,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.text,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
