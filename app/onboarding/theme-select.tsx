import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui';
import {
  CheckCircleIcon,
  PlantIcon,
  CatIcon,
  MapJapanIcon,
  SproutIcon,
} from '@/components/icons';
import { useGardenStore } from '@/store/useGardenStore';
import { useUserStore } from '@/store/useUserStore';

type ThemeOption = 'plant' | 'pet' | 'japan_trip';

function PlantStagePreview() {
  const stages = [
    { size: 8, opacity: 0.4 },
    { size: 10, opacity: 0.5 },
    { size: 12, opacity: 0.6 },
    { size: 14, opacity: 0.75 },
    { size: 16, opacity: 0.9 },
    { size: 18, opacity: 1.0 },
  ];
  return (
    <View style={previewStyles.row}>
      {stages.map((s, i) => (
        <View key={i} style={{ opacity: s.opacity }}>
          <SproutIcon width={s.size} height={s.size} color={Colors.green} />
        </View>
      ))}
    </View>
  );
}

const previewStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
});

interface ThemeCardProps {
  theme: ThemeOption;
  selected: boolean;
  onPress: () => void;
}

function PlantThemeCard({ selected, onPress }: { selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.themeCard, { backgroundColor: Colors.greenLight }, selected && styles.selectedCard]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.themeCardInner}>
        <PlantIcon width={32} height={32} color={Colors.greenDark} />
        <View style={styles.themeText}>
          <Text style={[styles.themeTitle, { color: Colors.greenDark }]}>植物を育てる</Text>
          <Text style={styles.themeDesc}>あなたの一歩が、種を芽吹かせ、花を咲かせる。</Text>
          <PlantStagePreview />
        </View>
      </View>
      {selected && (
        <View style={styles.check}>
          <CheckCircleIcon width={20} height={20} color={Colors.green} />
        </View>
      )}
    </TouchableOpacity>
  );
}

function PetThemeCard({ selected, onPress }: { selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.themeCard, { backgroundColor: '#FFF5EC' }, selected && styles.selectedCard]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.themeCardInner}>
        <CatIcon width={32} height={32} color={Colors.primaryDark} />
        <View style={styles.themeText}>
          <Text style={[styles.themeTitle, { color: Colors.primaryDark }]}>ペットのお世話</Text>
          <Text style={styles.themeDesc}>柴犬・猫・うさぎから選んで育てる。</Text>
        </View>
      </View>
      {selected && (
        <View style={styles.check}>
          <CheckCircleIcon width={20} height={20} color={Colors.primary} />
        </View>
      )}
    </TouchableOpacity>
  );
}

function JapanThemeCard({ selected, onPress }: { selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.themeCard, { backgroundColor: Colors.skyLight }, selected && styles.selectedCard]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.themeCardInner}>
        <MapJapanIcon width={32} height={32} color={Colors.sky} />
        <View style={styles.themeText}>
          <Text style={[styles.themeTitle, { color: Colors.sky }]}>日本一周の旅</Text>
          <Text style={styles.themeDesc}>一歩ずつ日本を巡る。47都道府県制覇！</Text>
        </View>
      </View>
      {selected && (
        <View style={styles.check}>
          <CheckCircleIcon width={20} height={20} color={Colors.sky} />
        </View>
      )}
    </TouchableOpacity>
  );
}

function ThemeCard({ theme, selected, onPress }: ThemeCardProps) {
  if (theme === 'plant') return <PlantThemeCard selected={selected} onPress={onPress} />;
  if (theme === 'pet') return <PetThemeCard selected={selected} onPress={onPress} />;
  return <JapanThemeCard selected={selected} onPress={onPress} />;
}

export default function ThemeSelectScreen() {
  const insets = useSafeAreaInsets();
  const [selectedTheme, setSelectedTheme] = useState<ThemeOption>('plant');
  const setTheme = useGardenStore((s) => s.setTheme);
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);

  const handleStart = () => {
    setTheme(selectedTheme);
    completeOnboarding();
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="やる気スイッチ"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>あなたの「やる気スイッチ」は？</Text>
        <Text style={styles.sub}>
          ゆるチャレンジを達成するたびに選んだテーマが少しずつ進みます。{'\n'}
          やらなかった日にペナルティはありません。
        </Text>

        <ThemeCard
          theme="plant"
          selected={selectedTheme === 'plant'}
          onPress={() => setSelectedTheme('plant')}
        />
        <ThemeCard
          theme="pet"
          selected={selectedTheme === 'pet'}
          onPress={() => setSelectedTheme('pet')}
        />
        <ThemeCard
          theme="japan_trip"
          selected={selectedTheme === 'japan_trip'}
          onPress={() => setSelectedTheme('japan_trip')}
        />

        <Button
          label="このテーマではじめる！"
          onPress={handleStart}
          variant="green"
          fullWidth
        />

        <Text style={styles.footer}>あとから設定で変更できます</Text>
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
    gap: 16,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Colors.text,
    textAlign: 'center',
  },
  sub: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 18,
  },
  themeCard: {
    height: 120,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'center',
    position: 'relative',
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  themeCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  themeText: {
    flex: 1,
    gap: 4,
  },
  themeTitle: {
    fontFamily: Fonts.display,
    fontSize: 14,
  },
  themeDesc: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Colors.text,
    lineHeight: 16,
  },
  check: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  footer: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
    textAlign: 'center',
  },
});
