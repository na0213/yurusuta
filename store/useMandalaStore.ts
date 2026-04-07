import { create } from 'zustand';
import { Mandala, MandalaCategory, MandalaAction } from '@/types';
import {
  getMandala,
  insertMandala,
  updateMandalaCenterText,
  getMandalaCategories,
  insertMandalaCategory,
  updateCategoryActive,
  updateCategoryCustomName,
  updateCategoryGoalText,
  updateCategoryAchieved,
  getMandalaActions,
  insertMandalaAction,
  updateMandalaAction,
  deleteMandalaAction,
  incrementActionCompleted,
} from '@/db/queries';
import { generateId, nowISOString } from '@/utils/uuid';
import { CATEGORY_PRESETS } from '@/constants/categories';

interface MandalaState {
  mandala: Mandala | null;
  categories: MandalaCategory[];
  actions: MandalaAction[];
}

interface MandalaActions {
  loadMandala: () => void;
  setCenterText: (text: string) => void;
  toggleCategory: (presetId: string) => void;
  addAction: (categoryId: string, text: string) => void;
  updateAction: (id: string, text: string) => void;
  removeAction: (id: string) => void;
  getActiveCategories: () => MandalaCategory[];
  getActionsByCategory: (categoryId: string) => MandalaAction[];
  incrementActionCompleted: (actionId: string) => void;
  setCategoryCustomName: (categoryId: string, customName: string | null) => void;
  setGoalText: (categoryId: string, goalText: string) => void;
  markCategoryAchieved: (categoryId: string) => void;
  unmarkCategoryAchieved: (categoryId: string) => void;
}

export const useMandalaStore = create<MandalaState & MandalaActions>((set, get) => ({
  mandala: null,
  categories: [],
  actions: [],

  loadMandala: () => {
    let mandala = getMandala();
    if (!mandala) {
      const now = nowISOString();
      mandala = {
        id: generateId(),
        center_text: '',
        created_at: now,
        updated_at: now,
      };
      insertMandala(mandala);

      // Insert all 8 category presets (inactive by default)
      const cats: MandalaCategory[] = CATEGORY_PRESETS.map((preset, index) => ({
        id: generateId(),
        mandala_id: mandala!.id,
        preset_id: preset.id,
        custom_name: null,
        sort_order: index,
        is_active: 0 as const,
        goal_text: null,
        is_achieved: 0 as const,
      }));
      cats.forEach((cat) => insertMandalaCategory(cat));
    }

    const categories = getMandalaCategories(mandala.id);
    const allActions: MandalaAction[] = [];
    for (const cat of categories) {
      const catActions = getMandalaActions(cat.id);
      allActions.push(...catActions);
    }

    set({ mandala, categories, actions: allActions });
  },

  setCenterText: (text) => {
    const { mandala } = get();
    const now = nowISOString();
    if (mandala) {
      updateMandalaCenterText(mandala.id, text, now);
      set({ mandala: { ...mandala, center_text: text, updated_at: now } });
    } else {
      const newMandala: Mandala = {
        id: generateId(),
        center_text: text,
        created_at: now,
        updated_at: now,
      };
      insertMandala(newMandala);
      set({ mandala: newMandala });
    }
  },

  toggleCategory: (presetId) => {
    const { categories } = get();
    const category = categories.find((c) => c.preset_id === presetId);
    if (!category) return;
    const newActive: 0 | 1 = category.is_active === 1 ? 0 : 1;
    updateCategoryActive(category.id, newActive);
    set({
      categories: categories.map((c) =>
        c.preset_id === presetId ? { ...c, is_active: newActive } : c
      ),
    });
  },

  addAction: (categoryId, text) => {
    const { actions } = get();
    const catActions = actions.filter((a) => a.category_id === categoryId);
    const newAction: MandalaAction = {
      id: generateId(),
      category_id: categoryId,
      text,
      sort_order: catActions.length,
      total_completed: 0,
      last_completed_at: null,
    };
    insertMandalaAction(newAction);
    set({ actions: [...actions, newAction] });
  },

  updateAction: (id, text) => {
    updateMandalaAction(id, text);
    set((state) => ({
      actions: state.actions.map((a) => (a.id === id ? { ...a, text } : a)),
    }));
  },

  removeAction: (id) => {
    deleteMandalaAction(id);
    set((state) => ({
      actions: state.actions.filter((a) => a.id !== id),
    }));
  },

  getActiveCategories: () => {
    return get().categories.filter((c) => c.is_active === 1);
  },

  getActionsByCategory: (categoryId) => {
    return get().actions.filter((a) => a.category_id === categoryId);
  },

  incrementActionCompleted: (actionId) => {
    const now = nowISOString();
    incrementActionCompleted(actionId, now);
    set((state) => ({
      actions: state.actions.map((a) =>
        a.id === actionId
          ? { ...a, total_completed: a.total_completed + 1, last_completed_at: now }
          : a
      ),
    }));
  },

  setCategoryCustomName: (categoryId, customName) => {
    updateCategoryCustomName(categoryId, customName && customName.trim() ? customName.trim() : null);
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId ? { ...c, custom_name: customName && customName.trim() ? customName.trim() : null } : c
      ),
    }));
  },

  setGoalText: (categoryId, goalText) => {
    updateCategoryGoalText(categoryId, goalText);
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId ? { ...c, goal_text: goalText } : c
      ),
    }));
  },

  markCategoryAchieved: (categoryId) => {
    updateCategoryAchieved(categoryId, 1);
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId ? { ...c, is_achieved: 1 as const } : c
      ),
    }));
  },

  unmarkCategoryAchieved: (categoryId) => {
    updateCategoryAchieved(categoryId, 0);
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId ? { ...c, is_achieved: 0 as const } : c
      ),
    }));
  },
}));
