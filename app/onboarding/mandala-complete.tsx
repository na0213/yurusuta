import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button, Card } from '@/components/ui';
import { MandalaGrid } from '@/components/mandala/MandalaGrid';
import { useMandalaStore } from '@/store/useMandalaStore';

export default function MandalaCompleteScreen() {
  const insets = useSafeAreaInsets();
  const { mandala, categories, actions, getActiveCategories } = useMandalaStore();
  const activeCategories = getActiveCategories();

  const totalActions = actions.filter((a) =>
    activeCategories.some((c) => c.id === a.category_id)
  ).length;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="マンダラ完成"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>あなたのゆるマンダラ</Text>

        <MandalaGrid
          centerText={mandala?.center_text ?? ''}
          categories={categories}
          actions={actions}
        />

        <Card variant="highlight" style={styles.summaryCard}>
          <Text style={styles.summaryText}>
            {activeCategories.length}つの領域 × {totalActions}つの小さな一歩{'\n'}
            ここからスタート！{'\n'}
            空いているマスは、いつでも追加できます。焦らなくて大丈夫。
          </Text>
        </Card>

        <Button
          label="次へ — やる気スイッチを選ぶ"
          onPress={() => router.push('/onboarding/theme-select')}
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
    fontSize: 14,
    color: Colors.primary,
    textAlign: 'center',
  },
  summaryCard: {
    alignItems: 'center',
  },
  summaryText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primaryDark,
    textAlign: 'center',
    lineHeight: 22,
  },
});
