import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput as RNTextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button, Annotation } from '@/components/ui';
import {
  TargetIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  PlusIcon,
} from '@/components/icons';
import { CategoryIcon } from '@/components/mandala/MandalaGrid';
import { CATEGORY_PRESETS } from '@/constants/categories';
import { useChallengeStore } from '@/store/useChallengeStore';
import { useMandalaStore } from '@/store/useMandalaStore';
import { useGardenStore } from '@/store/useGardenStore';
import { useAchievementQueue } from '@/contexts/AchievementContext';
import { getAchievementStageOpts } from '@/utils/achievementStageOpts';
import type { MandalaAction, MandalaCategory, DailyChallenge } from '@/types';

const MAX_ACTIONS_PER_CATEGORY = 8;
const DEFAULT_VISIBLE_ACTIONS = 4;

function formatLastDate(dateStr: string | null): string {
  if (!dateStr) return '初めて';
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

interface CategorySectionProps {
  category: MandalaCategory;
  presetColor: string;
  presetIconName: string;
  presetName: string;
  actions: MandalaAction[];
  todayChallenge: DailyChallenge | null;
  onSelectAction: (actionId: string) => void;
  onComplete: (challengeId: string) => void;
  onAddAction: (categoryId: string, text: string) => void;
  onEditAction: (actionId: string, text: string) => void;
  onDeleteAction: (actionId: string) => void;
}

function CategorySection({
  category,
  presetColor,
  presetIconName,
  presetName,
  actions,
  todayChallenge,
  onSelectAction,
  onComplete,
  onAddAction,
  onEditAction,
  onDeleteAction,
}: CategorySectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [newActionText, setNewActionText] = useState('');
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [showAllActions, setShowAllActions] = useState(false);

  const isCompleted = todayChallenge?.status === 'completed';
  const isPending = todayChallenge?.status === 'pending';
  const canReselect = isPending;
  const canManageActions = !isCompleted;
  const visibleActions = expanded && showAllActions ? actions : actions.slice(0, DEFAULT_VISIBLE_ACTIONS);
  const hasHiddenActions = actions.length > DEFAULT_VISIBLE_ACTIONS;

  const handleAddAction = () => {
    const trimmed = newActionText.trim();
    if (!trimmed) return;
    if (actions.length >= MAX_ACTIONS_PER_CATEGORY) {
      Alert.alert('', `アクションは1カテゴリにつき${MAX_ACTIONS_PER_CATEGORY}件までにしています。`);
      return;
    }
    onAddAction(category.id, trimmed);
    setNewActionText('');
  };

  const handleStartEdit = (action: MandalaAction) => {
    setEditingActionId(action.id);
    setEditingText(action.text);
  };

  const handleSaveEdit = () => {
    const trimmed = editingText.trim();
    if (!editingActionId || !trimmed) return;
    onEditAction(editingActionId, trimmed);
    setEditingActionId(null);
    setEditingText('');
  };

  const handleDelete = (action: MandalaAction) => {
    Alert.alert(
      'アクションを削除',
      'このアクションを削除しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除する',
          style: 'destructive',
          onPress: () => onDeleteAction(action.id),
        },
      ]
    );
  };

  return (
    <View style={[styles.sectionContainer, { borderColor: `${presetColor}80` }]}>
      {/* Section header */}
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <CategoryIcon iconName={presetIconName} color={presetColor} size={18} />
        <Text style={[styles.sectionName, { color: Colors.text }]}>
          {category.custom_name || presetName}
        </Text>
        {todayChallenge ? (
          <View style={[styles.statusBadge, isCompleted ? styles.statusDone : styles.statusPending]}>
            <Text style={[styles.statusBadgeText, { color: isCompleted ? Colors.primaryDark : presetColor }]}>
              {isCompleted ? '達成' : '選択中'}
            </Text>
          </View>
        ) : null}
        <ChevronDownIcon
          width={14}
          height={14}
          color={Colors.textLight}
        />
      </TouchableOpacity>

      {/* Today's challenge for this category */}
      {todayChallenge && (
        <View style={styles.challengeCard}>
          {isCompleted ? (
            <View style={[styles.challengeRow, styles.completedRow]}>
              <CheckCircleIcon width={18} height={18} color={Colors.primaryDark} />
              <View style={styles.challengeContent}>
                <Text style={styles.challengeText}>
                  {getActionText(todayChallenge, actions)}
                </Text>
                <Text style={styles.completedLabel}>達成済み</Text>
                <Text style={styles.completedHint}>
                  今日はここまででも十分。明日また、できる範囲で選べます。
                </Text>
              </View>
            </View>
          ) : isPending ? (
            <View style={styles.challengeRow}>
              <TargetIcon width={18} height={18} color={presetColor} />
              <View style={styles.challengeContent}>
                <Text style={styles.challengeText}>
                  {getActionText(todayChallenge, actions)}
                </Text>
                <TouchableOpacity
                  onPress={() => setExpanded(true)}
                  activeOpacity={0.7}
                  style={styles.reselectButton}
                >
                  <Text style={[styles.reselectText, { color: presetColor }]}>
                    項目を見直す
                  </Text>
                </TouchableOpacity>
              </View>
              <Button
                label="できた"
                variant="primary"
                size="small"
                onPress={() => onComplete(todayChallenge.id)}
              />
            </View>
          ) : null}
        </View>
      )}

      {/* Expanded: action list + add new action */}
      {expanded && (
        <View style={styles.actionList}>
          {visibleActions.map((action) => {
            const isSelected = todayChallenge?.action_id === action.id;
            const isEditing = editingActionId === action.id;
            const hasHistory = action.total_completed > 0 || action.last_completed_at != null;
            return (
              <TouchableOpacity
                key={action.id}
                style={[
                  styles.actionItem,
                  { borderLeftColor: presetColor },
                  isSelected && { backgroundColor: `${presetColor}10` },
                  !isSelected && hasHistory && styles.actionItemHistory,
                ]}
                onPress={() => {
                  if (!isEditing && (!todayChallenge || canReselect)) {
                    onSelectAction(action.id);
                  }
                }}
                activeOpacity={!isEditing && (!todayChallenge || canReselect) ? 0.7 : 1}
              >
                <View style={styles.actionContent}>
                  {isEditing ? (
                    <RNTextInput
                      style={styles.editActionInput}
                      value={editingText}
                      onChangeText={setEditingText}
                      onBlur={handleSaveEdit}
                      onSubmitEditing={handleSaveEdit}
                      autoFocus
                      returnKeyType="done"
                    />
                  ) : (
                    <Text style={styles.actionText}>{action.text}</Text>
                  )}
                  <Text style={styles.actionMeta}>
                    前回: {formatLastDate(action.last_completed_at)}
                  </Text>
                </View>
                {isSelected ? (
                  <CheckCircleIcon width={16} height={16} color={presetColor} />
                ) : !todayChallenge || canReselect ? (
                  <Text style={[styles.selectLabel, { color: presetColor }]}>選ぶ</Text>
                ) : null}
                {canManageActions && !isSelected && !isEditing && (
                  <View style={styles.actionControls}>
                    <TouchableOpacity onPress={() => handleStartEdit(action)} activeOpacity={0.7}>
                      <Text style={styles.actionEditText}>編集</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(action)} activeOpacity={0.7}>
                      <Text style={styles.actionDeleteText}>削除</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          {expanded && hasHiddenActions && (
            <TouchableOpacity
              style={styles.moreActionsButton}
              onPress={() => setShowAllActions((current) => !current)}
              activeOpacity={0.7}
            >
              <Text style={[styles.moreActionsText, { color: presetColor }]}>
                {showAllActions ? '表示をたたむ' : `もっと見る（あと${actions.length - DEFAULT_VISIBLE_ACTIONS}件）`}
              </Text>
            </TouchableOpacity>
          )}

          {/* Add new action inline */}
          {canManageActions && (
            <View style={[styles.addActionRow, { borderLeftColor: `${presetColor}60` }]}>
              <PlusIcon width={14} height={14} color={presetColor} />
              <RNTextInput
                style={styles.addActionInput}
                placeholder={
                  actions.length >= MAX_ACTIONS_PER_CATEGORY
                    ? `追加は${MAX_ACTIONS_PER_CATEGORY}件までです`
                    : '新しいアクションを追加'
                }
                placeholderTextColor={Colors.textLight}
                value={newActionText}
                onChangeText={setNewActionText}
                onSubmitEditing={handleAddAction}
                returnKeyType="done"
                editable={actions.length < MAX_ACTIONS_PER_CATEGORY}
              />
              {newActionText.trim().length > 0 && actions.length < MAX_ACTIONS_PER_CATEGORY && (
                <TouchableOpacity onPress={handleAddAction} activeOpacity={0.7}>
                  <Text style={[styles.addActionButton, { color: presetColor }]}>追加</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      )}

      {/* Collapsed hint */}
      {!expanded && !todayChallenge && actions.length === 0 && (
        <Text style={styles.noActionsText}>タップしてアクションを追加・選択</Text>
      )}
    </View>
  );
}

function getActionText(challenge: DailyChallenge, actions: MandalaAction[]): string {
  const action = actions.find((a) => a.id === challenge.action_id);
  return action?.text ?? '';
}

export default function ChallengeScreen() {
  const insets = useSafeAreaInsets();
  const categories = useMandalaStore((s) => s.categories);
  const allActions = useMandalaStore((s) => s.actions);
  const addAction = useMandalaStore((s) => s.addAction);
  const updateAction = useMandalaStore((s) => s.updateAction);
  const removeAction = useMandalaStore((s) => s.removeAction);
  const todayChallenges = useChallengeStore((s) => s.todayChallenges);
  const setTodayChallenge = useChallengeStore((s) => s.setTodayChallenge);
  const completeChallenge = useChallengeStore((s) => s.completeChallenge);
  const loadToday = useChallengeStore((s) => s.loadToday);
  const { enqueueFromResult } = useAchievementQueue();

  const completedCount = todayChallenges.filter((c) => c.status === 'completed').length;
  const totalCount = todayChallenges.length;

  const handleSelectAction = (actionId: string) => {
    setTodayChallenge(actionId);
    loadToday();
  };

  const handleAddAction = (categoryId: string, text: string) => {
    addAction(categoryId, text);
  };

  const handleEditAction = (actionId: string, text: string) => {
    updateAction(actionId, text);
  };

  const handleDeleteAction = (actionId: string) => {
    removeAction(actionId);
  };

  const handleComplete = (challengeId: string) => {
    const beforeGarden = useGardenStore.getState();
    const result = completeChallenge(challengeId);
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
    loadToday();
  };

  // Find the challenge for a given category
  const getChallengeForCategory = (categoryId: string): DailyChallenge | null => {
    return todayChallenges.find((c) => {
      const action = allActions.find((a) => a.id === c.action_id);
      return action && action.category_id === categoryId;
    }) ?? null;
  };

  // Show only active categories
  const activeCategories = categories.filter((c) => c.is_active === 1);

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader title="ゆるチャレンジ" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Status summary */}
        <View style={styles.statusRow}>
          <TargetIcon width={20} height={20} color={Colors.primary} />
          <Text style={styles.statusTitle}>今日のゆるチャレンジ</Text>
          {totalCount > 0 && (
            <Text style={styles.statusCount}>
              {completedCount}/{totalCount} 達成
            </Text>
          )}
        </View>
        <Text style={styles.statusSub}>
          各カテゴリから1つずつ、できる範囲で選んでみよう。
        </Text>

        {/* Category sections */}
        {activeCategories.map((category) => {
          const preset = CATEGORY_PRESETS.find((p) => p.id === category.preset_id);
          if (!preset) return null;

          const categoryActions = allActions.filter((a) => a.category_id === category.id);
          const todayChallenge = getChallengeForCategory(category.id);

          return (
            <CategorySection
              key={category.id}
              category={category}
              presetColor={preset.color}
              presetIconName={preset.iconName}
              presetName={preset.name}
              actions={categoryActions}
              todayChallenge={todayChallenge}
              onSelectAction={handleSelectAction}
              onComplete={handleComplete}
              onAddAction={handleAddAction}
              onEditAction={handleEditAction}
              onDeleteAction={handleDeleteAction}
            />
          );
        })}

        <Annotation message="「今日はどれも無理…」な日は、チャレンジを設定しなくてもOK。そんな日もあります。" />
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
    gap: 12,
    paddingBottom: 32,
  },

  // Status
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusTitle: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Colors.text,
    flex: 1,
  },
  statusCount: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.primaryDark,
  },
  statusSub: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
    marginTop: -4,
  },

  // Section
  sectionContainer: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    gap: 10,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionName: {
    fontFamily: Fonts.display,
    fontSize: 13,
  },
  goalLabel: {
    flex: 1,
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: Colors.textLight,
    textAlign: 'right',
  },
  noGoalText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: Colors.textLight,
    flex: 1,
    textAlign: 'right',
  },

  // Challenge card
  challengeCard: {
    gap: 8,
  },
  challengeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    backgroundColor: Colors.background,
    borderRadius: 10,
  },
  completedRow: {
    backgroundColor: Colors.primaryLighter,
  },
  challengeContent: {
    flex: 1,
    gap: 2,
  },
  challengeText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
  },
  completedLabel: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.primaryDark,
  },
  completedHint: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
    lineHeight: 15,
    marginTop: 2,
  },
  reselectButton: {
    alignSelf: 'flex-start',
    paddingTop: 2,
  },
  reselectText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 10,
  },

  // Select action
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  selectText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
  },

  // Action list
  actionList: {
    gap: 6,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: Colors.background,
    borderRadius: 8,
    borderLeftWidth: 3,
  },
  actionItemHistory: {
    backgroundColor: `${Colors.primary}10`,
  },
  actionContent: {
    flex: 1,
    gap: 2,
  },
  editActionInput: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    paddingVertical: 0,
  },
  actionText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
  },
  actionMeta: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
  },
  selectLabel: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    marginLeft: 8,
  },
  actionControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginLeft: 10,
  },
  actionEditText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.primaryDark,
  },
  actionDeleteText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.rose,
  },
  moreActionsButton: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  moreActionsText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
  },

  noActionsText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: Colors.textLight,
    textAlign: 'center',
    paddingVertical: 4,
  },

  // Status badge
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 'auto',
    marginRight: 4,
  },
  statusDone: {
    backgroundColor: `${Colors.primary}22`,
  },
  statusPending: {
    backgroundColor: `${Colors.primary}10`,
  },
  statusBadgeText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 9,
  },

  // Add action
  addActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: Colors.background,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderStyle: 'dashed',
    gap: 8,
  },
  addActionInput: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.text,
    paddingVertical: 0,
  },
  addActionButton: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    paddingHorizontal: 4,
  },
});
