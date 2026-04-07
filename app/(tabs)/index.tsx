import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { router, Redirect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { CircularProgress, GentleMessage } from '@/components/ui';
import {
  SunIcon,
  MoonIcon,
  TargetIcon,
  CheckCircleIcon,
  MapJapanIcon,
  SproutIcon,
  FlowerIcon,
  CatIcon,
} from '@/components/icons';
import { HamburgerMenu } from '@/components/layout/HamburgerMenu';
import { PlantVisual } from '@/components/garden/PlantVisual';
import { MandalaGrid } from '@/components/mandala/MandalaGrid';
import { CATEGORY_PRESETS } from '@/constants/categories';
import { useUserStore } from '@/store/useUserStore';
import { useChallengeStore } from '@/store/useChallengeStore';
import { useGardenStore } from '@/store/useGardenStore';
import { useMandalaStore } from '@/store/useMandalaStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const RING_SIZE = SCREEN_WIDTH * 0.52;
const HOME_BG = '#F9F5F0';

// ── Helpers ──────────────────────────────────────────────────────────────

const DAY_NAMES = ['日', '月', '火', '水', '木', '金', '土'] as const;

function formatDate(date: Date): string {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return `${m}月${d}日（${DAY_NAMES[date.getDay()]}）`;
}

// ── Growth Ring (hero) ───────────────────────────────────────────────────

function GrowthRing() {
  const {
    theme, currentStage, collection, totalPoints,
    getProgressToNextStage, getPointsToNextStage,
    getCurrentPlant, getCurrentPet, getCurrentPrefecture,
  } = useGardenStore();

  const progress = getProgressToNextStage();
  const pointsToNext = getPointsToNextStage();

  const ringColor = theme === 'plant' ? Colors.green : theme === 'pet' ? Colors.primary : Colors.sky;

  // Inner visual
  const renderInner = () => {
    if (theme === 'plant') {
      return <PlantVisual stage={currentStage} size={RING_SIZE * 0.65} />;
    }
    if (theme === 'pet') {
      return <CatIcon width={RING_SIZE * 0.4} height={RING_SIZE * 0.4} color={Colors.primaryDark} />;
    }
    return <MapJapanIcon width={RING_SIZE * 0.4} height={RING_SIZE * 0.4} color={Colors.sky} />;
  };

  // Label below ring
  const renderLabel = () => {
    if (theme === 'plant') {
      const plant = getCurrentPlant();
      if (!plant) return null;
      const stageName = plant.stageNames[currentStage] ?? '';
      const nextName = currentStage + 1 < plant.stageCount ? plant.stageNames[currentStage + 1] : null;
      return (
        <>
          <Text style={styles.ringTitle}>{plant.name}</Text>
          <Text style={styles.ringStage}>
            {stageName}{nextName ? ` → ${nextName}` : ''}
          </Text>
        </>
      );
    }
    if (theme === 'pet') {
      const pet = getCurrentPet();
      if (!pet) return null;
      return (
        <>
          <Text style={styles.ringTitle}>{pet.name}</Text>
          <Text style={styles.ringStage}>{pet.stageNames[currentStage] ?? ''}</Text>
        </>
      );
    }
    const pref = getCurrentPrefecture();
    if (!pref) return null;
    return (
      <>
        <Text style={styles.ringTitle}>{pref.name}</Text>
        <Text style={styles.ringStage}>{collection.length + 1}/47</Text>
      </>
    );
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => router.push('/(tabs)/garden')}
      style={styles.ringSection}
    >
      <View style={[styles.ringGlow, { shadowColor: `${ringColor}88` }]}>
        <CircularProgress
          size={RING_SIZE}
          strokeWidth={8}
          progress={progress}
          color={ringColor}
          trackColor={`${ringColor}25`}
        >
          {renderInner()}
        </CircularProgress>
      </View>

      <View style={styles.ringLabelArea}>
        {renderLabel()}
        <Text style={[styles.ringPts, { color: ringColor }]}>
          あと {pointsToNext}pt
        </Text>
      </View>

      {/* Floating total points badge */}
      <View style={[styles.ptsBadge, { backgroundColor: `${ringColor}18`, borderColor: `${ringColor}40` }]}>
        <Text style={[styles.ptsBadgeText, { color: ringColor }]}>
          {Math.floor(totalPoints)} pt
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// ── Today's Actions List ────────────────────────────────────────────────

function TodayActionsList() {
  const todayChallenges = useChallengeStore((s) => s.todayChallenges);
  const allActions = useMandalaStore((s) => s.actions);
  const categories = useMandalaStore((s) => s.categories);

  const hour = new Date().getHours();
  const isEvening = hour >= 17;

  if (todayChallenges.length === 0) {
    if (isEvening) {
      return (
        <View style={styles.stripEvening}>
          <MoonIcon width={16} height={16} color={Colors.lavender} />
          <Text style={styles.stripEveningText}>今日はおやすみの日。それでもOK。</Text>
          <TouchableOpacity onPress={() => router.push('/work/self-reset')}>
            <Text style={styles.stripLink}>リセット →</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.push('/(tabs)/challenge')}
        style={styles.stripNone}
      >
        <View style={styles.stripNoneIcon}>
          <TargetIcon width={16} height={16} color={Colors.textWhite} />
        </View>
        <Text style={styles.stripNoneText}>今日のゆるチャレンジを選ぼう</Text>
        <Text style={styles.stripArrow}>→</Text>
      </TouchableOpacity>
    );
  }

  const completedCount = todayChallenges.filter((c) => c.status === 'completed').length;
  const hasCompleted = completedCount > 0;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => router.push('/(tabs)/challenge')}
      style={[
        styles.todayActionsCard,
        hasCompleted && styles.todayActionsCardGlow,
      ]}
    >
      <View style={styles.todayActionsHeader}>
        <TargetIcon width={16} height={16} color={Colors.primary} />
        <Text style={styles.todayActionsTitle}>今日のアクション</Text>
        <Text style={styles.todayActionsCount}>
          {completedCount}/{todayChallenges.length}
        </Text>
      </View>
      {todayChallenges.map((challenge) => {
        const action = allActions.find((a) => a.id === challenge.action_id);
        if (!action) return null;
        const cat = categories.find((c) => c.id === action.category_id);
        const preset = cat ? CATEGORY_PRESETS.find((p) => p.id === cat.preset_id) : null;
        const isCompleted = challenge.status === 'completed';
        const accentColor = preset?.color ?? Colors.primary;

        return (
          <View
            key={challenge.id}
            style={[
              styles.todayActionRow,
              isCompleted && { backgroundColor: `${accentColor}12` },
            ]}
          >
            <View style={[styles.todayActionDot, { backgroundColor: accentColor, opacity: isCompleted ? 1 : 0.3 }]} />
            <Text
              style={[
                styles.todayActionText,
                isCompleted && { color: Colors.text, fontFamily: Fonts.displayMedium },
                !isCompleted && { color: Colors.textLight },
              ]}
              numberOfLines={1}
            >
              {action.text}
            </Text>
            {isCompleted && (
              <CheckCircleIcon width={14} height={14} color={Colors.green} />
            )}
          </View>
        );
      })}
    </TouchableOpacity>
  );
}

// ── Mandala Section ─────────────────────────────────────────────────────

function MandalaSection() {
  const { mandala, categories, actions } = useMandalaStore();

  return (
    <View style={styles.mandalaSection}>
      <MandalaGrid
        centerText={mandala?.center_text || 'なりたい自分'}
        categories={categories}
        actions={actions}
        onCategoryPress={(categoryId) => router.push(`/category/${categoryId}` as never)}
      />
    </View>
  );
}


// ── Main Screen ─────────────────────────────────────────────────────────

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const hasLoadedUser = useUserStore((s) => s.hasLoadedUser);
  const isOnboardingComplete = useUserStore((s) => s.isOnboardingComplete);
  const user = useUserStore((s) => s.user);
  const getDaysSinceStart = useUserStore((s) => s.getDaysSinceStart);

  const hour = new Date().getHours();
  const timeOfDay: 'morning' | 'afternoon' | 'evening' =
    hour < 11 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  const nickname = user?.nickname ?? 'あなた';
  const daysSinceStart = getDaysSinceStart();
  const getTodayStatus = useChallengeStore((s) => s.getTodayStatus);
  const todayStatus = getTodayStatus();

  const greetingText =
    timeOfDay === 'morning'
      ? `おはよう、${nickname}さん`
      : timeOfDay === 'afternoon'
      ? `こんにちは、${nickname}さん`
      : 'おつかれさま';

  const gentleMsg = (() => {
    if (timeOfDay !== 'evening')
      return { msg: '今日も「やらなきゃ」じゃなくて「できたらいいな」くらいで。', ic: <SproutIcon width={14} height={14} color={Colors.green} /> };
    if (todayStatus === 'all_completed')
      return { msg: '今日の一歩を、ちゃんとここに残せました。', ic: <FlowerIcon width={14} height={14} color={Colors.green} /> };
    return { msg: '休む日も、自己実現の一部です。', ic: <MoonIcon width={14} height={14} color={Colors.lavender} /> };
  })();

  if (!hasLoadedUser) return <View style={styles.container} />;
  if (!isOnboardingComplete) return <Redirect href="/onboarding/welcome" />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View pointerEvents="none" style={styles.bgLayer}>
        <LinearGradient
          colors={['rgba(246, 237, 141, 0.30)', 'rgba(246, 237, 141, 0.02)']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.7, y: 1 }}
          style={styles.bgOrbSun}
        />
        <LinearGradient
          colors={['rgba(232, 188, 215, 0.34)', 'rgba(167, 225, 227, 0.02)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.bgOrbLavender}
        />
        <LinearGradient
          colors={['rgba(249, 217, 222, 0.26)', 'rgba(249, 217, 222, 0.02)']}
          start={{ x: 0.3, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={styles.bgOrbRose}
        />
      </View>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting + Menu */}
        <View style={styles.greetingSection}>
          <View style={styles.greetingTopRow}>
            <View style={styles.greetingRow}>
              <Text style={styles.greetingText}>{greetingText}</Text>
              {timeOfDay === 'evening'
                ? <MoonIcon width={16} height={16} color={Colors.lavender} />
                : <SunIcon width={16} height={16} color={Colors.sun} />}
            </View>
            <HamburgerMenu />
          </View>
          <Text style={styles.dateText}>
            {formatDate(new Date())} — ゆるスタ{daysSinceStart}日目
          </Text>
        </View>

        {/* Growth Ring (hero) */}
        <GrowthRing />

        {/* Today's actions */}
        <TodayActionsList />

        {/* Mandala grid */}
        <MandalaSection />

        {/* Gentle message */}
        <GentleMessage message={gentleMsg.msg} icon={gentleMsg.ic} />
      </ScrollView>
    </View>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HOME_BG,
  },
  bgLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  bgOrbSun: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.72,
    height: SCREEN_WIDTH * 0.72,
    borderRadius: SCREEN_WIDTH,
    top: -SCREEN_WIDTH * 0.2,
    left: -SCREEN_WIDTH * 0.12,
  },
  bgOrbLavender: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.86,
    height: SCREEN_WIDTH * 0.86,
    borderRadius: SCREEN_WIDTH,
    top: SCREEN_WIDTH * 0.12,
    right: -SCREEN_WIDTH * 0.32,
  },
  bgOrbRose: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.66,
    height: SCREEN_WIDTH * 0.66,
    borderRadius: SCREEN_WIDTH,
    bottom: SCREEN_WIDTH * 0.1,
    left: -SCREEN_WIDTH * 0.24,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 20,
  },

  // Greeting
  greetingSection: { gap: 4, paddingTop: 12 },
  greetingTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  greetingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  greetingText: { fontFamily: Fonts.display, fontSize: 20, color: Colors.text },
  dateText: { fontFamily: Fonts.bodyLight, fontSize: 11, color: Colors.textLight },

  // Growth Ring
  ringSection: {
    alignItems: 'center',
    paddingVertical: 4,
    backgroundColor: 'rgba(255,255,255,0.34)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    shadowColor: 'rgba(0, 0, 0, 0.06)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 4,
  },
  ringGlow: {
    borderRadius: 999,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 0,
  },
  ringLabelArea: {
    alignItems: 'center',
    marginTop: 10,
    gap: 2,
  },
  ringTitle: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Colors.text,
  },
  ringStage: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
  },
  ringPts: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    marginTop: 2,
  },
  ptsBadge: {
    position: 'absolute',
    top: 8,
    right: SCREEN_WIDTH * 0.1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  ptsBadgeText: {
    fontFamily: Fonts.display,
    fontSize: 11,
  },

  // Challenge strip
  stripNone: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    shadowColor: 'rgba(0, 0, 0, 0.06)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 3,
  },
  stripNoneIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripNoneText: {
    flex: 1,
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.primaryDark,
  },
  stripArrow: {
    fontFamily: Fonts.display,
    fontSize: 14,
    color: Colors.primary,
  },

  // Today's actions card
  todayActionsCard: {
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 14,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    shadowColor: 'rgba(0, 0, 0, 0.06)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 3,
  },
  todayActionsCardGlow: {
    shadowColor: Colors.glowMint,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 16,
  },
  todayActionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  todayActionsTitle: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.text,
    flex: 1,
  },
  todayActionsCount: {
    fontFamily: Fonts.display,
    fontSize: 12,
    color: Colors.green,
  },
  todayActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  todayActionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  todayActionText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    flex: 1,
  },
  stripEvening: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: 'rgba(0, 0, 0, 0.06)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 3,
  },
  stripEveningText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textLight,
  },
  stripLink: {
    fontFamily: Fonts.displayMedium,
    fontSize: 10,
    color: Colors.lavender,
  },

  // Mandala section
  mandalaSection: {
    gap: 0,
  },

});
