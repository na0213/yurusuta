import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui';
import {
  CheckCircleIcon,
  BriefcaseIcon,
  RunnerIcon,
  BookIcon,
  HeartIcon,
  PaletteIcon,
  CoinIcon,
  LotusIcon,
  HouseIcon,
} from '@/components/icons';
import { CATEGORY_PRESETS } from '@/constants/categories';
import { useMandalaStore } from '@/store/useMandalaStore';
import type { CategoryPreset } from '@/types';

interface IconProps {
  width: number;
  height: number;
  color: string;
}

function CategoryIcon({ iconName, color, size }: { iconName: string; color: string; size: number }) {
  const props: IconProps = { width: size, height: size, color };
  switch (iconName) {
    case 'BriefcaseIcon': return <BriefcaseIcon {...props} />;
    case 'RunnerIcon': return <RunnerIcon {...props} />;
    case 'BookIcon': return <BookIcon {...props} />;
    case 'HeartIcon': return <HeartIcon {...props} />;
    case 'PaletteIcon': return <PaletteIcon {...props} />;
    case 'CoinIcon': return <CoinIcon {...props} />;
    case 'LotusIcon': return <LotusIcon {...props} />;
    case 'HouseIcon': return <HouseIcon {...props} />;
    default: return <BriefcaseIcon {...props} />;
  }
}

interface CategoryItemProps {
  preset: CategoryPreset;
  selected: boolean;
  onToggle: () => void;
}

function CategoryItem({ preset, selected, onToggle }: CategoryItemProps) {
  return (
    <TouchableOpacity
      style={[
        styles.categoryCard,
        selected
          ? { borderColor: preset.color, borderWidth: 1.5, backgroundColor: `${preset.color}14` }
          : styles.categoryCardInactive,
      ]}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      <View style={styles.categoryLeft}>
        <CategoryIcon iconName={preset.iconName} color={preset.color} size={24} />
        <View style={styles.categoryText}>
          <Text style={[styles.categoryName, { color: selected ? preset.color : Colors.text }]}>
            {preset.name}
          </Text>
          <Text style={styles.categoryDesc}>{preset.description}</Text>
        </View>
      </View>
      {selected && <CheckCircleIcon width={20} height={20} color={preset.color} />}
    </TouchableOpacity>
  );
}

export default function MandalaCategoriesScreen() {
  const insets = useSafeAreaInsets();
  const { categories, toggleCategory } = useMandalaStore();

  const activePresetIds = categories
    .filter((c) => c.is_active === 1)
    .map((c) => c.preset_id);

  const handleNext = () => {
    router.push('/onboarding/mandala-actions');
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="領域を選ぼう"
        showBack
        onBack={() => router.back()}
      />
      <View style={styles.header}>
        <Text style={styles.step}>STEP 2/3</Text>
        <Text style={styles.title}>動かしたい領域を選ぼう</Text>
        <Text style={styles.sub}>
          <Text style={styles.subBold}>3つから</Text>
          <Text>始めるのがおすすめ。あとから追加・変更できます。</Text>
        </Text>
        <Text style={styles.counter}>{activePresetIds.length}個選択中</Text>
      </View>

      <FlatList
        data={CATEGORY_PRESETS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CategoryItem
            preset={item}
            selected={activePresetIds.includes(item.id)}
            onToggle={() => toggleCategory(item.id)}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      />

      <View style={styles.footer}>
        <Button
          label="次へ — 小さな一歩を設定"
          onPress={handleNext}
          variant="primary"
          fullWidth
          disabled={activePresetIds.length === 0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 6,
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
  sub: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
  },
  subBold: {
    fontFamily: Fonts.display,
    fontSize: 11,
    color: Colors.text,
  },
  counter: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.primary,
    textAlign: 'center',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryCardInactive: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  categoryText: {
    flex: 1,
    gap: 2,
  },
  categoryName: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
  },
  categoryDesc: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
  },
  footer: {
    padding: 20,
  },
});
