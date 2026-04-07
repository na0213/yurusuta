import { create } from 'zustand';
import { DailyChallenge, Badge } from '@/types';
import {
  getDailyChallengesByDate,
  insertDailyChallenge,
  updateChallengeStatus,
  updateChallengeAction,
  getRecentChallenges,
  getDailyChallengeByDate,
} from '@/db/queries';
import { useMandalaStore } from './useMandalaStore';
import { useGardenStore } from './useGardenStore';
import { generateId, todayString, nowISOString } from '@/utils/uuid';

interface ChallengeState {
  todayChallenges: DailyChallenge[];
  recentChallenges: DailyChallenge[];
}

interface ChallengeActions {
  loadToday: () => void;
  setTodayChallenge: (actionId: string) => void;
  completeChallenge: (challengeId: string, note?: string) => { newBadges: Badge[]; stageUp: boolean };
  skipChallenge: (challengeId: string) => void;
  getTodayStatus: () => 'none' | 'partial' | 'all_completed';
  getTodayChallengeForCategory: (categoryId: string) => DailyChallenge | null;
  getRecentChallenges: (days: number) => DailyChallenge[];
  setTomorrowChallenge: (actionId: string) => void;
}

export const useChallengeStore = create<ChallengeState & ChallengeActions>((set, get) => ({
  todayChallenges: [],
  recentChallenges: [],

  loadToday: () => {
    const today = todayString();
    const challenges = getDailyChallengesByDate(today);
    const recent = getRecentChallenges(30);
    set({ todayChallenges: challenges, recentChallenges: recent });
  },

  setTodayChallenge: (actionId) => {
    const today = todayString();
    const { todayChallenges } = get();

    const mandalaState = useMandalaStore.getState();
    const action = mandalaState.actions.find((a) => a.id === actionId);
    if (!action) return;

    const existing = todayChallenges.find((c) => c.action_id === actionId);
    if (existing) return;

    const categoryChallenge = todayChallenges.find((c) => {
      const a = mandalaState.actions.find((ma) => ma.id === c.action_id);
      return a && a.category_id === action.category_id;
    });

    if (categoryChallenge) {
      if (categoryChallenge.status !== 'pending') return;

      updateChallengeAction(categoryChallenge.id, actionId);
      set({
        todayChallenges: todayChallenges.map((challenge) =>
          challenge.id === categoryChallenge.id
            ? { ...challenge, action_id: actionId }
            : challenge
        ),
      });
      return;
    }

    const challenge: DailyChallenge = {
      id: generateId(),
      action_id: actionId,
      date: today,
      status: 'pending',
      completed_at: null,
      note: null,
    };
    insertDailyChallenge(challenge);
    set({ todayChallenges: [...todayChallenges, challenge] });
  },

  completeChallenge: (challengeId, note) => {
    const { todayChallenges } = get();
    const challenge = todayChallenges.find((c) => c.id === challengeId);
    if (!challenge || challenge.status === 'completed') {
      return { newBadges: [], stageUp: false };
    }

    const now = nowISOString();
    updateChallengeStatus(challenge.id, 'completed', now, note ?? null);

    const updated: DailyChallenge = {
      ...challenge,
      status: 'completed',
      completed_at: now,
      note: note ?? null,
    };
    set({
      todayChallenges: todayChallenges.map((c) =>
        c.id === challengeId ? updated : c
      ),
    });

    // Cross-store: increment action completed count
    useMandalaStore.getState().incrementActionCompleted(challenge.action_id);

    // Cross-store: add 1.0 points to garden
    const result = useGardenStore.getState().addPoints(1.0, 'challenge');

    return {
      newBadges: result.newBadges,
      stageUp: result.stageUp,
    };
  },

  skipChallenge: (challengeId) => {
    const { todayChallenges } = get();
    const challenge = todayChallenges.find((c) => c.id === challengeId);
    if (!challenge) return;
    updateChallengeStatus(challenge.id, 'skipped', null, null);
    set({
      todayChallenges: todayChallenges.map((c) =>
        c.id === challengeId ? { ...c, status: 'skipped' as const } : c
      ),
    });
  },

  getTodayStatus: () => {
    const { todayChallenges } = get();
    if (todayChallenges.length === 0) return 'none';
    const allCompleted = todayChallenges.every((c) => c.status === 'completed');
    if (allCompleted) return 'all_completed';
    return 'partial';
  },

  getTodayChallengeForCategory: (categoryId) => {
    const { todayChallenges } = get();
    const mandalaState = useMandalaStore.getState();
    return todayChallenges.find((c) => {
      const action = mandalaState.actions.find((a) => a.id === c.action_id);
      return action && action.category_id === categoryId;
    }) ?? null;
  },

  getRecentChallenges: (days) => {
    return getRecentChallenges(days);
  },

  setTomorrowChallenge: (actionId) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    const existing = getDailyChallengeByDate(tomorrowStr);
    if (existing) return;

    const challenge: DailyChallenge = {
      id: generateId(),
      action_id: actionId,
      date: tomorrowStr,
      status: 'pending',
      completed_at: null,
      note: null,
    };
    insertDailyChallenge(challenge);
  },
}));
