import { create } from 'zustand';
import { User } from '@/types';
import {
  getUser,
  insertUser,
  updateUser,
  setOnboardingCompleted,
} from '@/db/queries';
import { generateId, nowISOString } from '@/utils/uuid';

interface UserState {
  user: User | null;
  isOnboardingComplete: boolean;
  hasLoadedUser: boolean;
}

interface UserActions {
  loadUser: () => void;
  setProfile: (nickname: string, ageRange: User['age_range'], concerns: string[]) => void;
  completeOnboarding: () => void;
  getDaysSinceStart: () => number;
}

export const useUserStore = create<UserState & UserActions>((set, get) => ({
  user: null,
  isOnboardingComplete: false,
  hasLoadedUser: false,

  loadUser: () => {
    const user = getUser();
    set({
      user,
      isOnboardingComplete: user?.onboarding_completed === 1,
      hasLoadedUser: true,
    });
  },

  setProfile: (nickname, ageRange, concerns) => {
    const existing = getUser();
    const now = nowISOString();
    if (existing) {
      updateUser(existing.id, {
        nickname,
        age_range: ageRange,
        concerns: JSON.stringify(concerns),
      });
      const updated = getUser();
      set({ user: updated });
    } else {
      const newUser: User = {
        id: generateId(),
        nickname,
        age_range: ageRange,
        concerns: JSON.stringify(concerns),
        created_at: now,
        onboarding_completed: 0,
      };
      insertUser(newUser);
      set({ user: newUser });
    }
  },

  completeOnboarding: () => {
    const { user } = get();
    if (!user) return;
    setOnboardingCompleted(user.id);
    set({ isOnboardingComplete: true, user: { ...user, onboarding_completed: 1 } });
  },

  getDaysSinceStart: () => {
    const { user } = get();
    if (!user) return 0;
    const start = new Date(user.created_at);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  },
}));
