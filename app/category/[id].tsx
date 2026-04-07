import { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput as RNTextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button, Card, Annotation } from '@/components/ui';
import {
  CheckCircleIcon,
  TargetIcon,
} from '@/components/icons';
import { CategoryIcon } from '@/components/mandala/MandalaGrid';
import { CATEGORY_PRESETS } from '@/constants/categories';
import { useMandalaStore } from '@/store/useMandalaStore';
import { useChallengeStore } from '@/store/useChallengeStore';
import { getChallengesByCategoryId } from '@/db/queries';
import type { DailyChallenge } from '@/types';

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

export default function CategoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const categories = useMandalaStore((s) => s.categories);
  const allActions = useMandalaStore((s) => s.actions);
  const setGoalText = useMandalaStore((s) => s.setGoalText);
  const markCategoryAchieved = useMandalaStore((s) => s.markCategoryAchieved);
  const unmarkCategoryAchieved = useMandalaStore((s) => s.unmarkCategoryAchieved);

  const todayChallenges = useChallengeStore((s) => s.todayChallenges);

  const category = categories.find((c) => c.id === id);
  const preset = category
    ? CATEGORY_PRESETS.find((p) => p.id === category.preset_id)
    : null;

  // Challenge history for this category
  const challengeHistory = useMemo(() => {
    if (!category) return [];
    return getChallengesByCategoryId(category.id, 30);
  }, [category]);

  const completedHistory = challengeHistory.filter((c) => c.status === 'completed');

  // Today's challenge for this category
  const todayChallenge = useMemo(() => {
    if (!category) return null;
    return todayChallenges.find((c) => {
      const action = allActions.find((a) => a.id === c.action_id);
      return action && action.category_id === category.id;
    }) ?? null;
  }, [category, todayChallenges, allActions]);

  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(category?.goal_text ?? '');

  if (!category || !preset) {
    return (
      <View style={styles.container}>
        <AppHeader title="" showBack onBack={() => router.back()} />
        <Text style={styles.errorText}>カテゴリが見つかりません</Text>
      </View>
    );
  }

  const hasGoal = category.goal_text != null && category.goal_text.length > 0;
  const isAchieved = category.is_achieved === 1;

  const handleSaveGoal = () => {
    const trimmed = goalInput.trim();
    if (trimmed.length === 0) return;
    setGoalText(category.id, trimmed);
    setIsEditingGoal(false);
  };

  const handleAchieve = () => {
    Alert.alert(
      '目標達成',
      `「${preset.name}」の目標を達成としてマークしますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '達成！',
          onPress: () => markCategoryAchieved(category.id),
        },
      ]
    );
  };

  const handleUnachieve = () => {
    unmarkCategoryAchieved(category.id);
  };

  const getActionTextById = (actionId: string): string => {
    const action = allActions.find((a) => a.id === actionId);
    return action?.text ?? '';
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title={preset.name}
        showBack
        onBack={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Category header */}
        <View style={styles.categoryHeader}>
          <View style={[styles.iconCircle, { backgroundColor: `${preset.color}20` }]}>
            <CategoryIcon iconName={preset.iconName} color={preset.color} size={32} />
          </View>
          <Text style={[styles.categoryName, { color: preset.color }]}>{preset.name}</Text>
          <Text style={styles.categoryDesc}>{preset.description}</Text>
        </View>

        {/* Goal section */}
        <Card>
          <Text style={styles.sectionTitle}>目標</Text>
          {isEditingGoal || !hasGoal ? (
            <View style={styles.goalEditContainer}>
              <RNTextInput
                style={styles.goalInput}
                value={goalInput}
                onChangeText={setGoalInput}
                placeholder="例：TOEIC 700点を取る"
                placeholderTextColor={Colors.textLight}
                multiline
              />
              <View style={styles.goalActions}>
                {hasGoal && (
                  <TouchableOpacity onPress={() => setIsEditingGoal(false)}>
                    <Text style={styles.cancelText}>キャンセル</Text>
                  </TouchableOpacity>
                )}
                <Button
                  label="保存"
                  variant="primary"
                  size="small"
                  onPress={handleSaveGoal}
                  disabled={goalInput.trim().length === 0}
                />
              </View>
            </View>
          ) : (
            <TouchableOpacity onPress={() => {
              setGoalInput(category.goal_text ?? '');
              setIsEditingGoal(true);
            }}>
              <View style={styles.goalDisplay}>
                <Text style={styles.goalText}>{category.goal_text}</Text>
                <Text style={styles.editHint}>タップして編集</Text>
              </View>
            </TouchableOpacity>
          )}
        </Card>

        {/* Today's challenge status */}
        {hasGoal && (
          <Card>
            <Text style={styles.sectionTitle}>今日のゆるチャレ</Text>
            {todayChallenge ? (
              <View style={[
                styles.todayChallengeCard,
                todayChallenge.status === 'completed' && styles.todayChallengeCompleted,
              ]}>
                {todayChallenge.status === 'completed' ? (
                  <CheckCircleIcon width={16} height={16} color={Colors.green} />
                ) : (
                  <TargetIcon width={16} height={16} color={preset.color} />
                )}
                <Text style={styles.todayChallengeText}>
                  {getActionTextById(todayChallenge.action_id)}
                </Text>
                <Text style={[
                  styles.todayStatus,
                  { color: todayChallenge.status === 'completed' ? Colors.green : Colors.textLight },
                ]}>
                  {todayChallenge.status === 'completed' ? '達成' : '未達成'}
                </Text>
              </View>
            ) : (
              <Text style={styles.noChallengeText}>
                チャレンジタブから設定できます
              </Text>
            )}
          </Card>
        )}

        {/* Challenge history */}
        {completedHistory.length > 0 && (
          <Card>
            <Text style={styles.sectionTitle}>ゆるチャレ履歴</Text>
            <View style={styles.historyList}>
              {completedHistory.map((challenge: DailyChallenge) => (
                <View key={challenge.id} style={styles.historyItem}>
                  <CheckCircleIcon width={14} height={14} color={Colors.green} />
                  <View style={styles.historyContent}>
                    <Text style={styles.historyText}>
                      {getActionTextById(challenge.action_id)}
                    </Text>
                    <Text style={styles.historyDate}>
                      {formatDate(challenge.date)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Achievement button */}
        {hasGoal && (
          <View style={styles.achieveSection}>
            {isAchieved ? (
              <>
                <View style={styles.achievedCard}>
                  <CheckCircleIcon width={28} height={28} color={Colors.primary} />
                  <Text style={styles.achievedTitle}>目標達成！</Text>
                  <Text style={styles.achievedDesc}>
                    「{category.goal_text}」を達成しました
                  </Text>
                </View>
                <TouchableOpacity onPress={handleUnachieve}>
                  <Text style={styles.unachieveLink}>達成を取り消す</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Annotation message="目標を達成したと感じたら、下のボタンを押してください。マンダラチャートに反映されます。" />
                <Button
                  label="達成！"
                  variant="primary"
                  fullWidth
                  onPress={handleAchieve}
                  icon={<CheckCircleIcon width={16} height={16} color={Colors.textWhite} />}
                />
              </>
            )}
          </View>
        )}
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
  errorText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
    marginTop: 40,
  },

  // Category header
  categoryHeader: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontFamily: Fonts.display,
    fontSize: 18,
  },
  categoryDesc: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
  },

  // Section
  sectionTitle: {
    fontFamily: Fonts.displayMedium,
    fontSize: 13,
    color: Colors.text,
    marginBottom: 8,
  },

  // Goal
  goalEditContainer: {
    gap: 8,
  },
  goalInput: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 10,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    minHeight: 48,
  },
  goalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 12,
  },
  cancelText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
  },
  goalDisplay: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    gap: 4,
  },
  goalText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.text,
  },
  editHint: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
  },

  // Today's challenge
  todayChallengeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 10,
  },
  todayChallengeCompleted: {
    backgroundColor: Colors.greenLight,
  },
  todayChallengeText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
  },
  todayStatus: {
    fontFamily: Fonts.displayMedium,
    fontSize: 10,
  },
  noChallengeText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
    paddingVertical: 8,
  },

  // History
  historyList: {
    gap: 8,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 4,
  },
  historyContent: {
    flex: 1,
    gap: 2,
  },
  historyText: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.text,
  },
  historyDate: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
  },

  // Achieve section
  achieveSection: {
    gap: 12,
    marginTop: 8,
  },
  achievedCard: {
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primaryLighter,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  achievedTitle: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.primaryDark,
  },
  achievedDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    textAlign: 'center',
  },
  unachieveLink: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
