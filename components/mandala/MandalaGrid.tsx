import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { ReactElement } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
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
import type { MandalaCategory, MandalaAction } from '@/types';

export function CategoryIcon({ iconName, color, size }: { iconName: string; color: string; size: number }) {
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

// Light pastel gradient pairs per category (goal set, not yet achieved)
const CATEGORY_GRADIENTS: Record<string, [string, string]> = {
  work: ['#C5F0F2', '#A7E1E3'],
  health: ['#E4F5DF', '#D3EACC'],
  learn: ['#F1D5E6', '#E8BCD7'],
  relationship: ['#FCE4E8', '#F9D9DE'],
  hobby: ['#FFF5A9', '#F6ED8D'],
  money: ['#D4F1EE', '#BFE7E2'],
  mind: ['#F0D2E4', '#E8BCD7'],
  life: ['#FBF0B9', '#F3E7B8'],
};

// Stronger/saturated gradient pairs per category (achieved)
const CATEGORY_ACHIEVED_GRADIENTS: Record<string, [string, string]> = {
  work: ['#BEECEF', '#A7E1E3'],
  health: ['#DDF0D8', '#D3EACC'],
  learn: ['#EED0E0', '#E8BCD7'],
  relationship: ['#FADDE3', '#F9D9DE'],
  hobby: ['#FBF2A1', '#F6ED8D'],
  money: ['#CCECE8', '#BFE7E2'],
  mind: ['#EFCDE1', '#E8BCD7'],
  life: ['#F8EEAF', '#F3E7B8'],
};

interface MandalaGridProps {
  centerText: string;
  categories: MandalaCategory[];
  actions: MandalaAction[];
  onCategoryPress?: (categoryId: string) => void;
}

const GRID_POSITIONS = [0, 1, 2, 3, 5, 6, 7, 8];
const CELL_GAP = 6;

export function MandalaGrid({ centerText, categories, actions, onCategoryPress }: MandalaGridProps) {
  // Map all 8 presets to their category data (always show all 8)
  const gridItems = CATEGORY_PRESETS.map((preset) => {
    const category = categories.find((c) => c.preset_id === preset.id);
    return { preset, category: category ?? null };
  });

  const cells: ReactElement[] = [];

  for (let i = 0; i < 9; i++) {
    if (i === 4) {
      // Center cell
      cells.push(
        <View key="center" style={styles.cellWrapper}>
          <LinearGradient
            colors={[Colors.primaryLighter, Colors.roseLight, Colors.lavenderLight]}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.centerCell}
          >
            <Text style={styles.centerText} numberOfLines={2}>
              {centerText || 'なりたい自分'}
            </Text>
          </LinearGradient>
        </View>
      );
    } else {
      const gridIndex = GRID_POSITIONS.indexOf(i);
      const item = gridItems[gridIndex];

      if (!item) continue;

      const { preset, category } = item;
      const hasGoal = category?.goal_text != null && category.goal_text.length > 0;
      const isAchieved = category?.is_achieved === 1;

      const catActions = category
        ? actions.filter((a) => a.category_id === category.id)
        : [];
      const completedTotal = catActions.reduce((sum, a) => sum + a.total_completed, 0);

      // Determine visual state
      let gradientColors: [string, string];
      let iconOpacity = 1;
      let borderStyle: object = {};

      if (isAchieved) {
        // State 3: Achieved — strong category color gradient + category border
        gradientColors = CATEGORY_ACHIEVED_GRADIENTS[preset.id] ?? ['#E0E0E0', '#D0D0D0'];
        borderStyle = { borderWidth: 2, borderColor: preset.color };
      } else if (hasGoal) {
        // State 2: Goal set — light pastel category color gradient
        gradientColors = CATEGORY_GRADIENTS[preset.id] ?? ['#F0F0F0', '#E8E8E8'];
      } else {
        // State 1: No goal — muted (no color)
        gradientColors = ['#F5F3EE', '#EDEBE6'];
        iconOpacity = 0.4;
      }

      const cellContent = (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.categoryCell, borderStyle]}
        >
          <View style={{ opacity: hasGoal || isAchieved ? 1 : iconOpacity }}>
            <CategoryIcon iconName={preset.iconName} color={Colors.primaryDark} size={28} />
          </View>
          <Text
            style={[
              styles.categoryName,
              { color: hasGoal || isAchieved ? Colors.text : Colors.textLight },
            ]}
            numberOfLines={1}
          >
            {category?.custom_name || preset.name}
          </Text>
          {isAchieved && (
            <View style={styles.achievedBadge}>
              <CheckCircleIcon width={12} height={12} color={preset.color} />
            </View>
          )}
          {!isAchieved && completedTotal > 0 && (
            <View style={[styles.countBadge, { backgroundColor: `${preset.color}30` }]}>
              <Text style={[styles.countText, { color: Colors.text }]}>
                {completedTotal}回
              </Text>
            </View>
          )}
        </LinearGradient>
      );

      if (onCategoryPress && category) {
        cells.push(
          <TouchableOpacity
            key={i}
            activeOpacity={0.75}
            onPress={() => onCategoryPress(category.id)}
            style={styles.cellWrapper}
          >
            {cellContent}
          </TouchableOpacity>
        );
      } else {
        cells.push(
          <View key={i} style={styles.cellWrapper}>
            {cellContent}
          </View>
        );
      }
    }
  }

  return (
    <View style={styles.grid}>
      {Array.from({ length: 3 }, (_, row) => (
        <View key={row} style={styles.row}>
          {cells.slice(row * 3, row * 3 + 3)}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: CELL_GAP,
  },
  row: {
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  cellWrapper: {
    flex: 1,
    aspectRatio: 1,
  },
  centerCell: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    overflow: 'hidden',
    shadowColor: 'rgba(0, 0, 0, 0.06)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.52)',
  },
  centerText: {
    fontFamily: Fonts.display,
    fontSize: 13,
    color: Colors.primaryDark,
    textAlign: 'center',
    lineHeight: 20,
  },
  categoryCell: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    gap: 4,
    overflow: 'hidden',
    shadowColor: Colors.shadowSoft,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  categoryName: {
    fontFamily: Fonts.display,
    fontSize: 13,
    textAlign: 'center',
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  countText: {
    fontFamily: Fonts.display,
    fontSize: 8,
    opacity: 0.92,
  },
  achievedBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
  },
});
