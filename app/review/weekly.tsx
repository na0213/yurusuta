import { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { CATEGORY_PRESETS } from '@/constants/categories';
import { Card } from '@/components/ui';
import { AppHeader } from '@/components/layout/AppHeader';
import { CategoryIcon } from '@/components/mandala/MandalaGrid';
import { SproutIcon, CheckCircleIcon, ChevronRightIcon } from '@/components/icons';
import { useLogStore } from '@/store/useLogStore';
import { useMandalaStore } from '@/store/useMandalaStore';

const ReviewPalette = {
  ink: Colors.text,
  muted: Colors.textLight,
  cream: Colors.primary,
  sand: Colors.border,
  moss: Colors.green,
  mossSoft: Colors.greenLight,
  amber: Colors.sun,
  amberSoft: Colors.sunLight,
  blush: Colors.rose,
  lavender: Colors.lavender,
  paper: Colors.card,
} as const;

function getWeekStartDate(): string {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));
  return monday.toISOString().split('T')[0];
}

function addDays(dateString: string, days: number): string {
  const date = new Date(dateString);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function formatDateLabel(dateString: string): string {
  const [year, month, day] = dateString.split('-');
  return `${year}年${Number(month)}月${Number(day)}日`;
}

function getMoodMemo(moodTrend: { day: string; mood: number | null }[]): string {
  const moods = moodTrend
    .map((entry) => entry.mood)
    .filter((mood): mood is number => mood != null);

  if (moods.length === 0) {
    return '今週の気分メモはまだありません。記録できた日だけ、そっと残せたら十分です。';
  }

  const average = moods.reduce((sum, mood) => sum + mood, 0) / moods.length;

  if (average >= 4.2) {
    return '今週は比較的いい感じの日が多めでした。軽く進められた感覚を来週にもつなげてみましょう。';
  }

  if (average >= 3) {
    return '今週は波がありつつも、ちゃんと日々を進めてこられました。ふつうに過ごせた日も大事な一歩です。';
  }

  return '今週は少ししんどさもありそうでした。そんな中でも残せた記録が、もう十分に意味のある一歩です。';
}

function getNextStepText(
  topCategoryId: string | null,
  categories: ReturnType<typeof useMandalaStore.getState>['categories'],
  actions: ReturnType<typeof useMandalaStore.getState>['actions']
): string {
  if (!topCategoryId) {
    return '来週も、できそうな日があればひとつだけ選んでみるくらいで大丈夫です。';
  }

  const category = categories.find((item) => item.id === topCategoryId);
  if (!category) {
    return '来週も、できそうな日があればひとつだけ選んでみるくらいで大丈夫です。';
  }

  const categoryActions = actions.filter((action) => action.category_id === category.id);
  const nextAction = categoryActions
    .slice()
    .sort((a, b) => a.total_completed - b.total_completed)[0];

  const preset = CATEGORY_PRESETS.find((item) => item.id === category.preset_id);
  const categoryName = category.custom_name || preset?.name || 'このカテゴリ';

  if (!nextAction) {
    return `${categoryName}で、来週もひとつ小さな一歩を選べたら十分です。`;
  }

  return `${categoryName}では「${nextAction.text}」を、もし余裕があったら試してみるのもよさそうです。`;
}

function WeeklyHero({
  startDate,
  endDate,
  daysActive,
}: {
  startDate: string;
  endDate: string;
  daysActive: number;
}) {
  return (
    <Card style={heroStyles.card}>
      <View style={heroStyles.iconWrap}>
        <SproutIcon width={18} height={18} color={Colors.greenDark} />
      </View>
      <View style={heroStyles.textWrap}>
        <Text style={heroStyles.title}>今週のやさしいスナップショット</Text>
        <Text style={heroStyles.period}>
          {formatDateLabel(startDate)} - {formatDateLabel(endDate)}
        </Text>
        <Text style={heroStyles.body}>
          今週は{daysActive}日、できた日がありました。連続ではなく、積み重なっていることを大事に見ています。
        </Text>
      </View>
    </Card>
  );
}

const heroStyles = StyleSheet.create({
  card: {
    backgroundColor: ReviewPalette.cream,
    borderWidth: 1,
    borderColor: ReviewPalette.sand,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.rose,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 17,
    color: ReviewPalette.ink,
  },
  period: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: ReviewPalette.muted,
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: ReviewPalette.ink,
    lineHeight: 20,
  },
});

function SummaryChips({
  daysActive,
  totalPoints,
  restDays,
}: {
  daysActive: number;
  totalPoints: number;
  restDays: number;
}) {
  return (
    <View style={summaryStyles.row}>
      <View style={[summaryStyles.chip, summaryStyles.mossChip]}>
        <Text style={[summaryStyles.value, summaryStyles.darkValue]}>{daysActive}日</Text>
        <Text style={summaryStyles.label}>できた日</Text>
      </View>
      <View style={[summaryStyles.chip, summaryStyles.greenChip]}>
        <Text style={[summaryStyles.value, summaryStyles.darkValue]}>
          {totalPoints.toFixed(totalPoints % 1 === 0 ? 0 : 1)}pt
        </Text>
        <Text style={summaryStyles.label}>今週のポイント</Text>
      </View>
      <View style={[summaryStyles.chip, summaryStyles.amberChip]}>
        <Text style={[summaryStyles.value, summaryStyles.darkValue]}>{restDays}日</Text>
        <Text style={summaryStyles.label}>お休みの日</Text>
      </View>
    </View>
  );
}

const summaryStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 2,
    borderWidth: 1,
  },
  mossChip: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryLight,
  },
  greenChip: {
    backgroundColor: Colors.green,
    borderColor: Colors.greenLight,
  },
  amberChip: {
    backgroundColor: Colors.sun,
    borderColor: Colors.sunLight,
  },
  paperChip: {
    backgroundColor: ReviewPalette.paper,
    borderColor: ReviewPalette.sand,
  },
  value: {
    fontFamily: Fonts.display,
    fontSize: 16,
  },
  darkValue: {
    color: ReviewPalette.ink,
  },
  label: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: ReviewPalette.ink,
  },
});

function TopCategoryCard({
  categoryId,
  count,
}: {
  categoryId: string | null;
  count: number;
}) {
  const categories = useMandalaStore((s) => s.categories);

  if (!categoryId) {
    return (
      <Card style={topCategoryStyles.card}>
        <Text style={sectionStyles.title}>よく触れたカテゴリ</Text>
        <Text style={sectionStyles.body}>
          今週はまだカテゴリの偏りはありません。できたことが一つでもあれば、それで十分です。
        </Text>
      </Card>
    );
  }

  const category = categories.find((item) => item.id === categoryId);
  if (!category) {
    return null;
  }

  const preset = CATEGORY_PRESETS.find((item) => item.id === category.preset_id);
  if (!preset) {
    return null;
  }

  return (
    <Card style={topCategoryStyles.card}>
      <Text style={sectionStyles.title}>よく触れたカテゴリ</Text>
      <View style={topCategoryStyles.row}>
        <View style={[topCategoryStyles.iconWrap, { backgroundColor: `${preset.color}20` }]}>
          <CategoryIcon iconName={preset.iconName} color={preset.color} size={18} />
        </View>
        <View style={topCategoryStyles.textWrap}>
          <Text style={topCategoryStyles.name}>{category.custom_name || preset.name}</Text>
          <Text style={topCategoryStyles.body}>
            今週はこの領域で{count}回動けました。無理なく触れられたテーマとして、来週も頼ってよさそうです。
          </Text>
        </View>
      </View>
    </Card>
  );
}

const topCategoryStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.primaryLighter,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontFamily: Fonts.displayMedium,
    fontSize: 13,
    color: ReviewPalette.ink,
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: ReviewPalette.ink,
    lineHeight: 19,
  },
});

function MoodMemoCard({ text }: { text: string }) {
  return (
    <Card style={moodStyles.card}>
      <Text style={sectionStyles.title}>気分メモのひとこと</Text>
      <Text style={sectionStyles.body}>{text}</Text>
    </Card>
  );
}

const moodStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.roseLight,
    borderWidth: 1,
    borderColor: Colors.rose,
  },
});

function NextStepCard({ text }: { text: string }) {
  return (
    <Card style={nextStepStyles.card}>
      <View style={nextStepStyles.header}>
        <CheckCircleIcon width={14} height={14} color={Colors.greenDark} />
        <Text style={sectionStyles.title}>来週の小さな一歩</Text>
      </View>
      <Text style={sectionStyles.body}>{text}</Text>
    </Card>
  );
}

const nextStepStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.lavender,
    borderWidth: 1,
    borderColor: Colors.lavender,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});

const sectionStyles = StyleSheet.create({
  title: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: ReviewPalette.ink,
    marginBottom: 8,
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: ReviewPalette.ink,
    lineHeight: 20,
  },
});

function FooterLink() {
  return (
    <TouchableOpacity
      style={footerLinkStyles.button}
      activeOpacity={0.7}
      onPress={() => router.back()}
    >
      <Text style={footerLinkStyles.text}>月間ログに戻る</Text>
      <ChevronRightIcon width={14} height={14} color={Colors.textLight} />
    </TouchableOpacity>
  );
}

const footerLinkStyles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  text: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: ReviewPalette.muted,
  },
});

export default function WeeklyReviewScreen() {
  const insets = useSafeAreaInsets();
  const getWeeklyStats = useLogStore((s) => s.getWeeklyStats);
  const categories = useMandalaStore((s) => s.categories);
  const actions = useMandalaStore((s) => s.actions);

  const weekStart = useMemo(() => getWeekStartDate(), []);
  const weekEnd = useMemo(() => addDays(weekStart, 6), [weekStart]);
  const stats = useMemo(() => getWeeklyStats(weekStart), [getWeeklyStats, weekStart]);

  const topCategory = useMemo(() => {
    if (stats.categoryBreakdown.length === 0) {
      return null;
    }

    return stats.categoryBreakdown
      .slice()
      .sort((a, b) => b.count - a.count)[0] ?? null;
  }, [stats.categoryBreakdown]);

  const moodMemo = useMemo(() => getMoodMemo(stats.moodTrend), [stats.moodTrend]);
  const nextStepText = useMemo(
    () => getNextStepText(topCategory?.categoryId ?? null, categories, actions),
    [topCategory, categories, actions]
  );

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader title="今週のふりかえり" showBack onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(300)}>
          <WeeklyHero startDate={weekStart} endDate={weekEnd} daysActive={stats.daysActive} />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(60)}>
          <SummaryChips
            daysActive={stats.daysActive}
            totalPoints={stats.totalPointsThisWeek}
            restDays={Math.max(0, 7 - stats.daysActive)}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(120)}>
          <TopCategoryCard
            categoryId={topCategory?.categoryId ?? null}
            count={topCategory?.count ?? 0}
          />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(180)}>
          <MoodMemoCard text={moodMemo} />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(240)}>
          <NextStepCard text={nextStepText} />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(300)}>
          <FooterLink />
        </Animated.View>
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
    paddingBottom: 32,
    gap: 14,
  },
});
