import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button, Card, Chip, Annotation } from '@/components/ui';
import {
  MoonIcon,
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
import { useChallengeStore } from '@/store/useChallengeStore';
import type { MandalaAction, MandalaCategory } from '@/types';

interface CategoryIconProps {
  iconName: string;
  color: string;
  size: number;
}

function CategoryIcon({ iconName, color, size }: CategoryIconProps) {
  const props = { width: size, height: size, color };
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

function formatDaysAgo(dateStr: string | null): string {
  if (!dateStr) return 'まだやったことがない';
  const last = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - last.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const month = last.getMonth() + 1;
  const day = last.getDate();
  if (diffDays === 0) return `${month}/${day} — 今日やった`;
  return `${month}/${day} — ${diffDays}日ぶり`;
}

interface ActionSelectItemProps {
  action: MandalaAction;
  selected: boolean;
  categoryColor: string;
  onSelect: () => void;
}

function ActionSelectItem({
  action,
  selected,
  categoryColor,
  onSelect,
}: ActionSelectItemProps) {
  return (
    <TouchableOpacity
      style={[
        styles.actionItem,
        { borderLeftColor: categoryColor },
        selected && styles.actionItemSelected,
      ]}
      onPress={onSelect}
      activeOpacity={0.7}
    >
      <View style={styles.actionItemContent}>
        <Text style={styles.actionItemText}>{action.text}</Text>
        <Text style={styles.actionItemDate}>
          最後にやったの：{formatDaysAgo(action.last_completed_at)}
        </Text>
      </View>
      {selected && (
        <CheckCircleIcon width={18} height={18} color={categoryColor} />
      )}
    </TouchableOpacity>
  );
}

export default function TomorrowScreen() {
  const insets = useSafeAreaInsets();
  const getActiveCategories = useMandalaStore((s) => s.getActiveCategories);
  const getActionsByCategory = useMandalaStore((s) => s.getActionsByCategory);
  const setTomorrowChallenge = useChallengeStore((s) => s.setTomorrowChallenge);

  const activeCategories: MandalaCategory[] = getActiveCategories();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    activeCategories[0]?.id ?? null
  );
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);

  const selectedCategory = activeCategories.find((c) => c.id === selectedCategoryId);
  const selectedPreset = selectedCategory
    ? CATEGORY_PRESETS.find((p) => p.id === selectedCategory.preset_id)
    : null;
  const actionsForCategory: MandalaAction[] = selectedCategoryId
    ? getActionsByCategory(selectedCategoryId)
    : [];

  const handleConfirm = () => {
    if (selectedActionId) {
      setTomorrowChallenge(selectedActionId);
    }
    router.back();
  };

  const handleSkip = () => {
    router.back();
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="明日の一歩"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Title row */}
        <View style={styles.titleRow}>
          <MoonIcon width={22} height={22} color={Colors.lavender} />
          <Text style={styles.title}>明日の一歩を先取り</Text>
        </View>
        <Text style={styles.sub}>決めておくと、明日の朝がラクになります</Text>

        {/* Category picker */}
        <Card>
          <Text style={styles.sectionLabel}>明日はどの領域を動かす？</Text>
          <View style={styles.chips}>
            {activeCategories.map((cat) => {
              const preset = CATEGORY_PRESETS.find((p) => p.id === cat.preset_id);
              if (!preset) return null;
              const isActive = selectedCategoryId === cat.id;
              return (
                <Chip
                  key={cat.id}
                  label={preset.name}
                  active={isActive}
                  color={preset.color}
                  icon={
                    <CategoryIcon
                      iconName={preset.iconName}
                      color={isActive ? preset.color : Colors.textLight}
                      size={12}
                    />
                  }
                  onPress={() => {
                    setSelectedCategoryId(cat.id);
                    setSelectedActionId(null);
                  }}
                />
              );
            })}
          </View>
        </Card>

        {/* Action list for selected category */}
        {actionsForCategory.length > 0 && selectedPreset && (
          <Card
            style={{ borderLeftWidth: 3, borderLeftColor: selectedPreset.color }}
          >
            {actionsForCategory.map((action) => (
              <ActionSelectItem
                key={action.id}
                action={action}
                selected={selectedActionId === action.id}
                categoryColor={selectedPreset.color}
                onSelect={() => setSelectedActionId(action.id)}
              />
            ))}
          </Card>
        )}

        <Annotation
          message={'「明日はできないかも」と思ったら、もっと小さくしてもOK。\n「靴を履いて外に出る」だけでも立派な一歩。'}
        />

        <Button
          label="これにする！"
          onPress={handleConfirm}
          variant="primary"
          fullWidth
          disabled={!selectedActionId}
        />

        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>明日決める → スキップ</Text>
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
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },

  // Header section
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.text,
  },
  sub: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
    marginTop: -8,
  },

  // Category picker
  sectionLabel: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.text,
    marginBottom: 10,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  // Action items
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderLeftWidth: 3,
    gap: 10,
    borderRadius: 4,
    marginBottom: 6,
  },
  actionItemSelected: {
    backgroundColor: Colors.primaryLighter,
  },
  actionItemContent: {
    flex: 1,
    gap: 3,
  },
  actionItemText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    fontWeight: '500',
  },
  actionItemDate: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
  },

  // Skip
  skipButton: {
    alignSelf: 'center',
    paddingVertical: 8,
  },
  skipText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
  },
});
