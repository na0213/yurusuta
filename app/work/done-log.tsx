import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput as RNTextInput,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button, Card, MoodSelector } from '@/components/ui';
import { FlowerIcon } from '@/components/icons';
import { useLogStore } from '@/store/useLogStore';
import { useGardenStore } from '@/store/useGardenStore';
import { useAchievementQueue } from '@/contexts/AchievementContext';
import { getAchievementStageOpts } from '@/utils/achievementStageOpts';

interface NumberCircleProps {
  n: number;
}

function NumberCircle({ n }: NumberCircleProps) {
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18">
      <Circle cx={9} cy={9} r={9} fill={Colors.primaryLight} />
      <SvgText
        x={9}
        y={13}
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

interface InputRowProps {
  n: number;
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  faded?: boolean;
}

function InputRow({ n, value, onChange, placeholder, faded = false }: InputRowProps) {
  return (
    <View style={[styles.inputRow, faded && styles.faded]}>
      <NumberCircle n={n} />
      <RNTextInput
        style={styles.rowInput}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={Colors.textLight}
      />
    </View>
  );
}

export default function DoneLogScreen() {
  const insets = useSafeAreaInsets();
  const addDoneLog = useLogStore((s) => s.addDoneLog);
  const { enqueueFromResult } = useAchievementQueue();

  const [item1, setItem1] = useState('');
  const [item2, setItem2] = useState('');
  const [item3, setItem3] = useState('');
  const [mood, setMood] = useState<number | null>(null);

  const hasAnyItem = item1.trim().length > 0 || item2.trim().length > 0 || item3.trim().length > 0;

  const handleSave = () => {
    const items = [item1.trim(), item2.trim(), item3.trim()].filter(Boolean);
    if (items.length === 0) {
      Alert.alert('', '1つ以上入力してください');
      return;
    }
    const beforeGarden = useGardenStore.getState();
    const result = addDoneLog(items, mood ?? 3);
    const afterGarden = useGardenStore.getState();
    const beforeSnap = {
      theme: beforeGarden.theme,
      currentStage: beforeGarden.currentStage,
      currentItemId: beforeGarden.currentItemId,
    };
    const afterSnap = {
      theme: afterGarden.theme,
      currentStage: afterGarden.currentStage,
      currentItemId: afterGarden.currentItemId,
    };
    enqueueFromResult(result, {
      ...(result.stageUp ? getAchievementStageOpts(beforeSnap, afterSnap) : {}),
    });
    router.back();
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="できたこと"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title row */}
        <View style={styles.titleRow}>
          <FlowerIcon width={22} height={22} color={Colors.primary} />
          <Text style={styles.title}>今日のできたこと</Text>
        </View>
        <Text style={styles.sub}>1つでもOK。書けない日があっても大丈夫。</Text>

        {/* Input card */}
        <Card style={styles.inputCard}>
          <InputRow
            n={1}
            value={item1}
            onChange={setItem1}
            placeholder="例：朝ちゃんと起きた"
          />
          <View style={styles.separator} />
          <InputRow
            n={2}
            value={item2}
            onChange={setItem2}
            placeholder="例：水を2リットル飲んだ"
          />
          <View style={styles.separator} />
          <InputRow
            n={3}
            value={item3}
            onChange={setItem3}
            placeholder="もう1つ（任意）"
            faded
          />
          <Text style={styles.hint}>1つでもOK。書けない日があっても大丈夫。</Text>
        </Card>

        {/* Mood selector */}
        <Card style={styles.moodCard}>
          <Text style={styles.moodLabel}>今日の気分は？</Text>
          <MoodSelector value={mood} onChange={setMood} />
        </Card>

        {/* CTA */}
        <Button
          label="記録する"
          onPress={handleSave}
          variant="primary"
          fullWidth
          icon={<FlowerIcon width={14} height={14} color={Colors.text} />}
          disabled={!hasAnyItem}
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

  // Input rows
  inputCard: {
    borderColor: Colors.primaryLight,
    backgroundColor: Colors.primaryLighter,
  },
  moodCard: {
    borderColor: Colors.primaryLight,
    backgroundColor: Colors.card,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  rowInput: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    paddingVertical: 6,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  faded: {
    opacity: 0.5,
  },
  hint: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
    marginTop: 8,
    textAlign: 'center',
  },

  // Mood
  moodLabel: {
    fontFamily: Fonts.displayMedium,
    fontSize: 13,
    color: Colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
});
