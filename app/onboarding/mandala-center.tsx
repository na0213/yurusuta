import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button, AppTextInput, Annotation } from '@/components/ui';
import { StarIcon } from '@/components/icons';
import { useMandalaStore } from '@/store/useMandalaStore';

export default function MandalaCenterScreen() {
  const insets = useSafeAreaInsets();
  const setCenterText = useMandalaStore((s) => s.setCenterText);
  const mandala = useMandalaStore((s) => s.mandala);

  const [text, setText] = useState(mandala?.center_text ?? '');

  const handleNext = () => {
    if (text.trim()) {
      setCenterText(text.trim());
    }
    router.push('/onboarding/mandala-categories');
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="なりたい自分"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>STEP 1/3</Text>
        <Text style={styles.title}>あなたの「なりたい自分」は？</Text>

        <View style={styles.iconRow}>
          <StarIcon width={40} height={40} color={Colors.primary} />
        </View>

        <AppTextInput
          placeholder="例：もう少し自分を好きになる"
          value={text}
          onChangeText={setText}
          multiline
        />

        <Annotation message="大きな目標じゃなくていい。「なんとなくこうなれたら」くらいで十分です。" />

        <Button
          label="次へ — 領域を選ぼう"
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
  step: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Colors.primary,
    textAlign: 'center',
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Colors.text,
    textAlign: 'center',
  },
  iconRow: {
    alignItems: 'center',
  },
});
