import { create } from 'zustand';
import {
  DoneLog,
  MentalWork,
  MentalWorkContent,
  WeeklyStats,
  MonthlyStats,
  AddPointsResult,
  ReviewDayDetail,
} from '@/types';
import {
  insertDoneLog,
  insertMentalWork,
  getRecentDoneLogs,
  getRecentMentalWorks,
  getDoneLogsByDateRange,
  getDoneLogByDate,
  getDailyChallengesByDate,
  getMentalWorksByDateRange,
  getMentalWorksByDate,
  getChallengesByDateRange,
} from '@/db/queries';
import { useGardenStore } from './useGardenStore';
import { useMandalaStore } from './useMandalaStore';
import { generateId, todayString, nowISOString } from '@/utils/uuid';

interface LogState {
  recentDoneLogs: DoneLog[];
  recentMentalWorks: MentalWork[];
}

interface LogActions {
  loadLogs: () => void;
  addDoneLog: (items: string[], mood: number) => AddPointsResult;
  addMentalWork: (type: MentalWork['type'], content: MentalWorkContent) => AddPointsResult;
  getWeeklyStats: (weekStartDate: string) => WeeklyStats;
  getMonthlyStats: (year: number, month: number) => MonthlyStats;
  getReviewDayDetail: (date: string) => ReviewDayDetail;
  generateFeedback: (stats: MonthlyStats | WeeklyStats) => string;
}

export const useLogStore = create<LogState & LogActions>((set) => ({
  recentDoneLogs: [],
  recentMentalWorks: [],

  loadLogs: () => {
    const recentDoneLogs = getRecentDoneLogs(30);
    const recentMentalWorks = getRecentMentalWorks(30);
    set({ recentDoneLogs, recentMentalWorks });
  },

  addDoneLog: (items, mood) => {
    const today = todayString();
    const now = nowISOString();
    const log: DoneLog = {
      id: generateId(),
      date: today,
      items: JSON.stringify(items),
      mood: mood as 1 | 2 | 3 | 4 | 5,
      created_at: now,
    };
    insertDoneLog(log);
    set((state) => ({
      recentDoneLogs: [log, ...state.recentDoneLogs].slice(0, 30),
    }));

    return useGardenStore.getState().addPoints(0.5, 'done_log');
  },

  addMentalWork: (type, content) => {
    const today = todayString();
    const now = nowISOString();
    const work: MentalWork = {
      id: generateId(),
      date: today,
      type,
      content: JSON.stringify(content),
      points_awarded: 1.0,
      created_at: now,
    };
    insertMentalWork(work);
    set((state) => ({
      recentMentalWorks: [work, ...state.recentMentalWorks].slice(0, 30),
    }));

    // Mental work earns same points as challenge (1.0 pt)
    return useGardenStore.getState().addPoints(1.0, 'mental_work');
  },

  getWeeklyStats: (weekStartDate) => {
    const start = new Date(weekStartDate);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const endDate = end.toISOString().split('T')[0];

    const challenges = getChallengesByDateRange(weekStartDate, endDate);
    const doneLogs = getDoneLogsByDateRange(weekStartDate, endDate);
    const mentalWorks = getMentalWorksByDateRange(weekStartDate, endDate);

    const completedChallenges = challenges.filter((c) => c.status === 'completed');

    // Days active = unique dates with any activity
    const activeDates = new Set<string>();
    completedChallenges.forEach((c) => activeDates.add(c.date));
    doneLogs.forEach((l) => activeDates.add(l.date));
    mentalWorks.forEach((w) => activeDates.add(w.date));

    // Points this week
    const challengePoints = completedChallenges.length * 1.0;
    const doneLogPoints = doneLogs.length * 0.5;
    const mentalWorkPoints = mentalWorks.length * 1.0;
    const totalPointsThisWeek = challengePoints + doneLogPoints + mentalWorkPoints;

    const mandalaActions = useMandalaStore.getState().actions;
    const categoryCountMap = new Map<string, number>();
    completedChallenges.forEach((challenge) => {
      const action = mandalaActions.find((item) => item.id === challenge.action_id);
      if (!action) {
        return;
      }

      categoryCountMap.set(
        action.category_id,
        (categoryCountMap.get(action.category_id) ?? 0) + 1
      );
    });
    const categoryBreakdown = Array.from(categoryCountMap.entries()).map(([categoryId, count]) => ({
      categoryId,
      count,
    }));

    // Mood trend: 7 days from week start
    const moodMap = new Map<string, number>();
    doneLogs.forEach((l) => moodMap.set(l.date, l.mood));
    const moodTrend = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const day = d.toISOString().split('T')[0];
      return { day, mood: moodMap.get(day) ?? null };
    });

    // Keywords from done logs (simple word frequency)
    const wordCount = new Map<string, number>();
    doneLogs.forEach((l) => {
      const parsedItems = JSON.parse(l.items) as string[];
      parsedItems.forEach((item) => {
        const words = item.split(/[\s、。！？,.!?]+/);
        words.forEach((w) => {
          const trimmed = w.trim();
          if (trimmed.length >= 2) {
            wordCount.set(trimmed, (wordCount.get(trimmed) ?? 0) + 1);
          }
        });
      });
    });
    const strengthKeywords = Array.from(wordCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([word, count]) => ({ word, count }));

    const gardenState = useGardenStore.getState();
    const gardenHighlight =
      gardenState.theme === 'plant'
        ? `今週は${totalPointsThisWeek}ptを獲得。植物が育っています。`
        : gardenState.theme === 'pet'
        ? `今週は${totalPointsThisWeek}ptを獲得。ペットが成長しています。`
        : `今週は${totalPointsThisWeek}ptを獲得。旅が進んでいます。`;

    return {
      daysActive: activeDates.size,
      totalPointsThisWeek,
      categoryBreakdown,
      moodTrend,
      strengthKeywords,
      gardenHighlight,
    };
  },

  getMonthlyStats: (year, month) => {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const challenges = getChallengesByDateRange(startDate, endDate);
    const doneLogs = getDoneLogsByDateRange(startDate, endDate);
    const mentalWorks = getMentalWorksByDateRange(startDate, endDate);

    const completedChallenges = challenges.filter((c) => c.status === 'completed');

    const activeDates = new Set<string>();
    completedChallenges.forEach((c) => activeDates.add(c.date));
    doneLogs.forEach((l) => activeDates.add(l.date));
    mentalWorks.forEach((w) => activeDates.add(w.date));

    const calendarData = Array.from({ length: lastDay }, (_, i) => {
      const day = String(i + 1).padStart(2, '0');
      const date = `${year}-${String(month).padStart(2, '0')}-${day}`;
      const hasChallenge = completedChallenges.some((c) => c.date === date);
      const hasWork =
        doneLogs.some((l) => l.date === date) ||
        mentalWorks.some((w) => w.date === date);
      return { date, isActive: hasChallenge || hasWork };
    });

    return {
      totalActions:
        completedChallenges.length + doneLogs.length + mentalWorks.length,
      daysActive: activeDates.size,
      totalDays: lastDay,
      categoryBreakdown: [],
      calendarData,
    };
  },

  getReviewDayDetail: (date) => {
    const challenges = getDailyChallengesByDate(date).filter((item) => item.status === 'completed');
    const doneLog = getDoneLogByDate(date);
    const mentalWorks = getMentalWorksByDate(date);
    const mandalaActions = useMandalaStore.getState().actions;

    const challengeItems = challenges
      .map((challenge) => mandalaActions.find((action) => action.id === challenge.action_id)?.text ?? null)
      .filter((text): text is string => text != null && text.length > 0);

    const workItems = mentalWorks.map((work) => {
      switch (work.type) {
        case 'self_reset':
          return '自分責めリセットをした';
        case 'tomorrow_prep':
          return '明日の準備をした';
        case 'done_log':
          return 'できたことを振り返った';
        default:
          return 'メンタルワークをした';
      }
    });

    const doneLogItems = doneLog ? (JSON.parse(doneLog.items) as string[]) : [];

    return {
      date,
      challengeItems,
      workItems,
      doneLogItems,
      mood: doneLog?.mood ?? null,
    };
  },

  generateFeedback: (stats) => {
    const daysActive = stats.daysActive;
    if (daysActive >= 5) {
      return `今週は${daysActive}日も動けました。すごい。できなかった日は「お休みの日」。それでいい。`;
    } else if (daysActive >= 3) {
      return `今週は${daysActive}日動けました。十分です。できなかった日は「お休みの日」。それでいい。`;
    } else if (daysActive >= 1) {
      return `今週は${daysActive}日。ゼロじゃないことが大事です。できなかった日は「お休みの日」。`;
    }
    return `今週はお休み週間でした。休むことも、自己実現の一部です。`;
  },
}));
