import { View, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import {
  StarIcon,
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
import type { MandalaCategory } from '@/types';

interface CategoryIconProps {
  iconName: string;
  color: string;
  size: number;
}

function CategoryIcon({ iconName, color, size }: CategoryIconProps) {
  const props = { width: size, height: size, color };
  switch (iconName) {
    case 'BriefcaseIcon':
      return <BriefcaseIcon {...props} />;
    case 'RunnerIcon':
      return <RunnerIcon {...props} />;
    case 'BookIcon':
      return <BookIcon {...props} />;
    case 'HeartIcon':
      return <HeartIcon {...props} />;
    case 'PaletteIcon':
      return <PaletteIcon {...props} />;
    case 'CoinIcon':
      return <CoinIcon {...props} />;
    case 'LotusIcon':
      return <LotusIcon {...props} />;
    case 'HouseIcon':
      return <HouseIcon {...props} />;
    default:
      return <BriefcaseIcon {...props} />;
  }
}

interface MiniMandalaProps {
  categories: MandalaCategory[];
}

const CELL_SIZE = 24;
const CELL_GAP = 3;

// Grid positions for 8 surrounding cells (indices 0-8, skipping 4=center)
const GRID_POSITIONS = [0, 1, 2, 3, 5, 6, 7, 8];

export function MiniMandala({ categories }: MiniMandalaProps) {
  const activeCategories = categories.filter((c) => c.is_active === 1);

  // Build 9-cell array: index 4 = center, rest = categories in order
  const cells: React.ReactElement[] = [];

  for (let i = 0; i < 9; i++) {
    if (i === 4) {
      cells.push(
        <View key="center" style={[styles.cell, styles.centerCell]}>
          <StarIcon width={8} height={8} color={Colors.textWhite} />
        </View>
      );
    } else {
      const posIndex = GRID_POSITIONS.indexOf(i);
      const cat = activeCategories[posIndex];
      if (cat) {
        const preset = CATEGORY_PRESETS.find((p) => p.id === cat.preset_id);
        if (preset) {
          cells.push(
            <View
              key={i}
              style={[styles.cell, { backgroundColor: `${preset.color}22` }]}
            >
              <CategoryIcon iconName={preset.iconName} color={preset.color} size={10} />
            </View>
          );
        } else {
          cells.push(<View key={i} style={[styles.cell, styles.emptyCell]} />);
        }
      } else {
        cells.push(<View key={i} style={[styles.cell, styles.emptyCell]} />);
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
    width: CELL_SIZE * 3 + CELL_GAP * 2,
  },
  row: {
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerCell: {
    backgroundColor: Colors.primary,
  },
  emptyCell: {
    backgroundColor: Colors.border,
    opacity: 0.5,
  },
});
