import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput as RNTextInput,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button, Card } from '@/components/ui';
import {
  ShieldHeartIcon,
  FlowerIcon,
  MoonIcon,
  ChevronDownIcon,
} from '@/components/icons';
import { useLogStore } from '@/store/useLogStore';
import { useGardenStore } from '@/store/useGardenStore';
import { useAchievementQueue } from '@/contexts/AchievementContext';
import { getAchievementStageOpts } from '@/utils/achievementStageOpts';

export default function SelfResetScreen() {
  const insets = useSafeAreaInsets();
  const addMentalWork = useLogStore((s) => s.addMentalWork);
  const { enqueueFromResult } = useAchievementQueue();

  const [q1Text, setQ1Text] = useState('');
  const [q2Text, setQ2Text] = useState('');
  const [saved, setSaved] = useState(false);

  const showNegBubble = q1Text.trim().length > 0;
  const showPosBubble = q2Text.trim().length > 0;

  const handleNext = () => {
    if (!saved && (q1Text.trim() || q2Text.trim())) {
      const beforeGarden = useGardenStore.getState();
      const result = addMentalWork('self_reset', {
        negative: q1Text.trim(),
        positive: q2Text.trim(),
      });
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
      setSaved(true);
    }
    router.push('/work/tomorrow');
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="自分責めリセット"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.subtitle}>
          今日できなかった自分を、少しだけゆるめよう
        </Text>

        {/* Q1 */}
        <Card>
          <Text style={styles.questionTitle}>今、自分にどんな言葉をかけてる？</Text>
          <RNTextInput
            style={styles.textInput}
            value={q1Text}
            onChangeText={setQ1Text}
            placeholder={'例：「また今日もできなかった…」'}
            placeholderTextColor={Colors.textLight}
            multiline
            textAlignVertical="top"
          />
        </Card>

        {/* Negative bubble */}
        {showNegBubble && (
          <Animated.View entering={FadeIn.duration(300)} style={styles.negativeBubble}>
            <View style={styles.bubbleLabelRow}>
              <ShieldHeartIcon width={10} height={10} color={Colors.rose} />
              <Text style={styles.negativeLabelText}>自分への厳しい声</Text>
            </View>
            <Text style={styles.negativeBubbleText}>{q1Text}</Text>
          </Animated.View>
        )}

        {/* Arrow indicators */}
        {showNegBubble && (
          <View style={styles.arrowsContainer}>
            <Animated.View entering={FadeIn.duration(200).delay(0)}>
              <ChevronDownIcon width={20} height={20} color={Colors.primaryLight} />
            </Animated.View>
            <Animated.View entering={FadeIn.duration(200).delay(100)}>
              <ChevronDownIcon width={20} height={20} color={Colors.primaryLight} />
            </Animated.View>
            <Animated.View entering={FadeIn.duration(200).delay(200)}>
              <ChevronDownIcon width={20} height={20} color={Colors.primaryLight} />
            </Animated.View>
          </View>
        )}

        {/* Q2 */}
        <Card>
          <Text style={styles.questionTitle}>親友が同じことを言っていたら？</Text>
          <Text style={styles.questionSub}>その友達にどう声をかけますか？</Text>
          <RNTextInput
            style={styles.textInput}
            value={q2Text}
            onChangeText={setQ2Text}
            placeholder="例：「それだけ頑張ったんだから、仕方ないよ」"
            placeholderTextColor={Colors.textLight}
            multiline
            textAlignVertical="top"
          />
        </Card>

        {/* Positive bubble */}
        {showPosBubble && (
          <Animated.View entering={FadeIn.duration(300)} style={styles.positiveBubble}>
            <View style={styles.bubbleLabelRow}>
              <FlowerIcon width={10} height={10} color={Colors.green} />
              <Text style={styles.positiveLabelText}>やさしく言い換えると</Text>
            </View>
            <Text style={styles.positiveBubbleText}>{q2Text}</Text>
          </Animated.View>
        )}

        {/* Encouragement message */}
        <View style={styles.messageCard}>
          <Text style={styles.messageText}>
            {'その言葉、自分にもかけてあげて。\nできなかった日にこのワークをやれたこと自体が、すごいことです。'}
          </Text>
        </View>

        {/* CTA */}
        <Button
          label="明日の小さな一歩を決める →"
          onPress={handleNext}
          variant="primary"
          fullWidth
          icon={<MoonIcon width={14} height={14} color={Colors.textWhite} />}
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
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
  },

  // Question cards
  questionTitle: {
    fontFamily: Fonts.displayMedium,
    fontSize: 13,
    color: Colors.text,
    marginBottom: 8,
  },
  questionSub: {
    fontFamily: Fonts.bodyLight,
    fontSize: 11,
    color: Colors.textLight,
    marginBottom: 8,
  },
  textInput: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 10,
    minHeight: 72,
    textAlignVertical: 'top',
  },

  // Bubbles
  negativeBubble: {
    backgroundColor: Colors.roseLight,
    borderWidth: 1,
    borderColor: Colors.rose,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  positiveBubble: {
    backgroundColor: Colors.greenLight,
    borderWidth: 1,
    borderColor: Colors.green,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  bubbleLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  negativeLabelText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.rose,
  },
  positiveLabelText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.green,
  },
  negativeBubbleText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.rose,
    lineHeight: 20,
  },
  positiveBubbleText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.greenDark,
    lineHeight: 20,
  },

  // Arrows
  arrowsContainer: {
    alignItems: 'center',
    gap: 0,
    marginVertical: -8,
  },

  // Encouragement
  messageCard: {
    backgroundColor: Colors.primaryLighter,
    borderRadius: 12,
    padding: 16,
  },
  messageText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primaryDark,
    textAlign: 'center',
    lineHeight: 22,
  },
});
