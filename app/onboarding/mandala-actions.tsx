import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput as RNTextInput,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button, Annotation } from '@/components/ui';
import {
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

function NumberCircle({ n, color }: { n: number; color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20">
      <Circle cx={10} cy={10} r={10} fill={color} />
      <SvgText
        x={10}
        y={14}
        textAnchor="middle"
        fill="white"
        fontSize={10}
        fontFamily={Fonts.display}
      >
        {n}
      </SvgText>
    </Svg>
  );
}

interface ActionInputRowProps {
  n: number;
  color: string;
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  faded?: boolean;
}

function ActionInputRow({ n, color, value, onChange, placeholder, faded = false }: ActionInputRowProps) {
  return (
    <View style={[styles.actionRow, faded && styles.faded]}>
      <NumberCircle n={n} color={color} />
      <RNTextInput
        style={styles.actionInput}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={Colors.textLight}
      />
    </View>
  );
}

export default function MandalaActionsScreen() {
  const insets = useSafeAreaInsets();
  const { getActiveCategories, addAction } = useMandalaStore();
  const activeCategories = getActiveCategories();

  const [actionTexts, setActionTexts] = useState<Record<string, [string, string, string]>>(() => {
    const initial: Record<string, [string, string, string]> = {};
    activeCategories.forEach((cat) => {
      initial[cat.id] = ['', '', ''];
    });
    return initial;
  });

  const updateText = useCallback((catId: string, index: 0 | 1 | 2, text: string) => {
    setActionTexts((prev) => {
      const current = prev[catId] ?? ['', '', ''];
      const updated: [string, string, string] = [current[0], current[1], current[2]];
      updated[index] = text;
      return { ...prev, [catId]: updated };
    });
  }, []);

  const hasAnyAction = Object.values(actionTexts).some((texts) =>
    texts.some((t) => t.trim().length > 0)
  );

  const handleComplete = () => {
    activeCategories.forEach((cat) => {
      const texts = actionTexts[cat.id] ?? ['', '', ''];
      texts.forEach((text) => {
        if (text.trim()) {
          addAction(cat.id, text.trim());
        }
      });
    });
    router.push('/onboarding/mandala-complete');
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="小さな一歩"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>STEP 3/3</Text>
        <Text style={styles.title}>各領域の「小さな一歩」を決めよう</Text>

        {activeCategories.map((cat) => {
          const preset = CATEGORY_PRESETS.find((p) => p.id === cat.preset_id);
          if (!preset) return null;
          const texts = actionTexts[cat.id] ?? ['', '', ''];

          return (
            <View key={cat.id} style={styles.section}>
              <View style={styles.sectionHeader}>
                <CategoryIcon iconName={preset.iconName} color={preset.color} size={18} />
                <Text style={[styles.sectionTitle, { color: preset.color }]}>{preset.name}</Text>
              </View>
              <ActionInputRow
                n={1}
                color={preset.color}
                value={texts[0]}
                onChange={(t) => updateText(cat.id, 0, t)}
                placeholder="例：5分だけ取り組む"
              />
              <ActionInputRow
                n={2}
                color={preset.color}
                value={texts[1]}
                onChange={(t) => updateText(cat.id, 1, t)}
                placeholder="例：関連する動画を1本見る"
              />
              <ActionInputRow
                n={3}
                color={preset.color}
                value={texts[2]}
                onChange={(t) => updateText(cat.id, 2, t)}
                placeholder="追加（任意）"
                faded
              />
            </View>
          );
        })}

        <Annotation message={'5分でできるくらいがちょうどいい。1つだけでもOKです。\nヒント:「英語を30分勉強」→ ゆるスタ流 →「英語アプリを1分だけ開く」'} />

        <Button
          label="マンダラ完成！"
          onPress={handleComplete}
          variant="primary"
          fullWidth
          disabled={!hasAnyAction}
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
    fontSize: 15,
    color: Colors.text,
    textAlign: 'center',
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 14,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  faded: {
    opacity: 0.5,
  },
  actionInput: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    paddingVertical: 4,
  },
});
