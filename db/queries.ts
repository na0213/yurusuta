import { getDatabase } from './schema';
import {
  User,
  Mandala,
  MandalaCategory,
  MandalaAction,
  DailyChallenge,
  MentalWork,
  DoneLog,
  GardenState,
  AppSetting,
} from '@/types';

// ─── Users ───────────────────────────────────────────────

export function insertUser(user: User): void {
  const db = getDatabase();
  db.runSync(
    `INSERT INTO users (id, nickname, age_range, concerns, created_at, onboarding_completed)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [user.id, user.nickname, user.age_range, user.concerns, user.created_at, user.onboarding_completed]
  );
}

export function getUser(): User | null {
  const db = getDatabase();
  return db.getFirstSync<User>('SELECT * FROM users LIMIT 1') ?? null;
}

export function updateUser(id: string, fields: Partial<Omit<User, 'id'>>): void {
  const db = getDatabase();
  const entries = Object.entries(fields);
  if (entries.length === 0) return;
  const setClause = entries.map(([k]) => `${k} = ?`).join(', ');
  const values = entries.map(([, v]) => v);
  db.runSync(`UPDATE users SET ${setClause} WHERE id = ?`, [...values, id]);
}

export function setOnboardingCompleted(id: string): void {
  const db = getDatabase();
  db.runSync('UPDATE users SET onboarding_completed = 1 WHERE id = ?', [id]);
}

// ─── Mandala ─────────────────────────────────────────────

export function insertMandala(mandala: Mandala): void {
  const db = getDatabase();
  db.runSync(
    `INSERT INTO mandala (id, center_text, created_at, updated_at)
     VALUES (?, ?, ?, ?)`,
    [mandala.id, mandala.center_text, mandala.created_at, mandala.updated_at]
  );
}

export function getMandala(): Mandala | null {
  const db = getDatabase();
  return db.getFirstSync<Mandala>('SELECT * FROM mandala LIMIT 1') ?? null;
}

export function updateMandalaCenterText(id: string, centerText: string, updatedAt: string): void {
  const db = getDatabase();
  db.runSync(
    'UPDATE mandala SET center_text = ?, updated_at = ? WHERE id = ?',
    [centerText, updatedAt, id]
  );
}

// ─── Mandala Categories ──────────────────────────────────

export function insertMandalaCategory(category: MandalaCategory): void {
  const db = getDatabase();
  db.runSync(
    `INSERT INTO mandala_categories (id, mandala_id, preset_id, custom_name, sort_order, is_active, goal_text, is_achieved)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [category.id, category.mandala_id, category.preset_id, category.custom_name, category.sort_order, category.is_active, category.goal_text, category.is_achieved]
  );
}

export function getMandalaCategories(mandalaId: string): MandalaCategory[] {
  const db = getDatabase();
  return db.getAllSync<MandalaCategory>(
    'SELECT * FROM mandala_categories WHERE mandala_id = ? ORDER BY sort_order',
    [mandalaId]
  );
}

export function getActiveCategories(mandalaId: string): MandalaCategory[] {
  const db = getDatabase();
  return db.getAllSync<MandalaCategory>(
    'SELECT * FROM mandala_categories WHERE mandala_id = ? AND is_active = 1 ORDER BY sort_order',
    [mandalaId]
  );
}

export function updateCategoryActive(id: string, isActive: 0 | 1): void {
  const db = getDatabase();
  db.runSync('UPDATE mandala_categories SET is_active = ? WHERE id = ?', [isActive, id]);
}

export function updateCategoryCustomName(id: string, customName: string | null): void {
  const db = getDatabase();
  db.runSync('UPDATE mandala_categories SET custom_name = ? WHERE id = ?', [customName, id]);
}

export function updateCategoryGoalText(id: string, goalText: string | null): void {
  const db = getDatabase();
  db.runSync('UPDATE mandala_categories SET goal_text = ? WHERE id = ?', [goalText, id]);
}

export function updateCategoryAchieved(id: string, isAchieved: 0 | 1): void {
  const db = getDatabase();
  db.runSync('UPDATE mandala_categories SET is_achieved = ? WHERE id = ?', [isAchieved, id]);
}

// ─── Mandala Actions ─────────────────────────────────────

export function insertMandalaAction(action: MandalaAction): void {
  const db = getDatabase();
  db.runSync(
    `INSERT INTO mandala_actions (id, category_id, text, sort_order, total_completed, last_completed_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [action.id, action.category_id, action.text, action.sort_order, action.total_completed, action.last_completed_at]
  );
}

export function getMandalaActions(categoryId: string): MandalaAction[] {
  const db = getDatabase();
  return db.getAllSync<MandalaAction>(
    'SELECT * FROM mandala_actions WHERE category_id = ? ORDER BY sort_order',
    [categoryId]
  );
}

export function getAllMandalaActions(): MandalaAction[] {
  const db = getDatabase();
  return db.getAllSync<MandalaAction>('SELECT * FROM mandala_actions ORDER BY sort_order');
}

export function getMandalaAction(id: string): MandalaAction | null {
  const db = getDatabase();
  return db.getFirstSync<MandalaAction>('SELECT * FROM mandala_actions WHERE id = ?', [id]) ?? null;
}

export function updateMandalaAction(id: string, text: string): void {
  const db = getDatabase();
  db.runSync('UPDATE mandala_actions SET text = ? WHERE id = ?', [text, id]);
}

export function deleteMandalaAction(id: string): void {
  const db = getDatabase();
  db.runSync('DELETE FROM mandala_actions WHERE id = ?', [id]);
}

export function incrementActionCompleted(id: string, completedAt: string): void {
  const db = getDatabase();
  db.runSync(
    'UPDATE mandala_actions SET total_completed = total_completed + 1, last_completed_at = ? WHERE id = ?',
    [completedAt, id]
  );
}

// ─── Daily Challenges ─────────────────────────────────────

export function insertDailyChallenge(challenge: DailyChallenge): void {
  const db = getDatabase();
  db.runSync(
    `INSERT INTO daily_challenges (id, action_id, date, status, completed_at, note)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [challenge.id, challenge.action_id, challenge.date, challenge.status, challenge.completed_at, challenge.note]
  );
}

export function getDailyChallengeByDate(date: string): DailyChallenge | null {
  const db = getDatabase();
  return db.getFirstSync<DailyChallenge>(
    'SELECT * FROM daily_challenges WHERE date = ? LIMIT 1',
    [date]
  ) ?? null;
}

export function getDailyChallengesByDate(date: string): DailyChallenge[] {
  const db = getDatabase();
  return db.getAllSync<DailyChallenge>(
    'SELECT * FROM daily_challenges WHERE date = ? ORDER BY rowid',
    [date]
  );
}

export function getChallengesByCategoryId(categoryId: string, limit: number = 30): DailyChallenge[] {
  const db = getDatabase();
  return db.getAllSync<DailyChallenge>(
    `SELECT dc.* FROM daily_challenges dc
     INNER JOIN mandala_actions ma ON dc.action_id = ma.id
     WHERE ma.category_id = ?
     ORDER BY dc.date DESC
     LIMIT ?`,
    [categoryId, limit]
  );
}

export function updateChallengeStatus(
  id: string,
  status: 'pending' | 'completed' | 'skipped',
  completedAt: string | null,
  note: string | null
): void {
  const db = getDatabase();
  db.runSync(
    'UPDATE daily_challenges SET status = ?, completed_at = ?, note = ? WHERE id = ?',
    [status, completedAt, note, id]
  );
}

export function updateChallengeAction(id: string, actionId: string): void {
  const db = getDatabase();
  db.runSync('UPDATE daily_challenges SET action_id = ? WHERE id = ?', [actionId, id]);
}

export function getRecentChallenges(days: number): DailyChallenge[] {
  const db = getDatabase();
  return db.getAllSync<DailyChallenge>(
    `SELECT * FROM daily_challenges
     ORDER BY date DESC
     LIMIT ?`,
    [days]
  );
}

export function getChallengesByDateRange(startDate: string, endDate: string): DailyChallenge[] {
  const db = getDatabase();
  return db.getAllSync<DailyChallenge>(
    'SELECT * FROM daily_challenges WHERE date >= ? AND date <= ? ORDER BY date DESC',
    [startDate, endDate]
  );
}

// ─── Mental Works ─────────────────────────────────────────

export function insertMentalWork(work: MentalWork): void {
  const db = getDatabase();
  db.runSync(
    `INSERT INTO mental_works (id, date, type, content, points_awarded, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [work.id, work.date, work.type, work.content, work.points_awarded, work.created_at]
  );
}

export function getMentalWorksByDate(date: string): MentalWork[] {
  const db = getDatabase();
  return db.getAllSync<MentalWork>(
    'SELECT * FROM mental_works WHERE date = ? ORDER BY created_at DESC',
    [date]
  );
}

export function getRecentMentalWorks(limit: number): MentalWork[] {
  const db = getDatabase();
  return db.getAllSync<MentalWork>(
    'SELECT * FROM mental_works ORDER BY created_at DESC LIMIT ?',
    [limit]
  );
}

export function getMentalWorksByDateRange(startDate: string, endDate: string): MentalWork[] {
  const db = getDatabase();
  return db.getAllSync<MentalWork>(
    'SELECT * FROM mental_works WHERE date >= ? AND date <= ? ORDER BY created_at DESC',
    [startDate, endDate]
  );
}

export function getSelfResetCount(): number {
  const db = getDatabase();
  const row = db.getFirstSync<{ count: number }>(
    "SELECT COUNT(*) as count FROM mental_works WHERE type = 'self_reset'"
  );
  return row?.count ?? 0;
}

// ─── Done Logs ───────────────────────────────────────────

export function insertDoneLog(log: DoneLog): void {
  const db = getDatabase();
  db.runSync(
    `INSERT INTO done_logs (id, date, items, mood, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [log.id, log.date, log.items, log.mood, log.created_at]
  );
}

export function getDoneLogByDate(date: string): DoneLog | null {
  const db = getDatabase();
  return db.getFirstSync<DoneLog>(
    'SELECT * FROM done_logs WHERE date = ? LIMIT 1',
    [date]
  ) ?? null;
}

export function getRecentDoneLogs(limit: number): DoneLog[] {
  const db = getDatabase();
  return db.getAllSync<DoneLog>(
    'SELECT * FROM done_logs ORDER BY created_at DESC LIMIT ?',
    [limit]
  );
}

export function getDoneLogsByDateRange(startDate: string, endDate: string): DoneLog[] {
  const db = getDatabase();
  return db.getAllSync<DoneLog>(
    'SELECT * FROM done_logs WHERE date >= ? AND date <= ? ORDER BY date DESC',
    [startDate, endDate]
  );
}

// ─── Garden State ─────────────────────────────────────────

export function insertGardenState(state: GardenState): void {
  const db = getDatabase();
  db.runSync(
    `INSERT INTO garden_state (id, theme, total_points, current_stage, current_item_id, collection, badges, self_reset_count, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      state.id,
      state.theme,
      state.total_points,
      state.current_stage,
      state.current_item_id,
      state.collection,
      state.badges,
      state.self_reset_count,
      state.updated_at,
    ]
  );
}

export function getGardenState(): GardenState | null {
  const db = getDatabase();
  return db.getFirstSync<GardenState>('SELECT * FROM garden_state LIMIT 1') ?? null;
}

export function updateGardenState(id: string, fields: Partial<Omit<GardenState, 'id'>>): void {
  const db = getDatabase();
  const entries = Object.entries(fields);
  if (entries.length === 0) return;
  const setClause = entries.map(([k]) => `${k} = ?`).join(', ');
  const values = entries.map(([, v]) => v);
  db.runSync(`UPDATE garden_state SET ${setClause} WHERE id = ?`, [...values, id]);
}

// ─── App Settings ────────────────────────────────────────

export function getSetting(key: string): string | null {
  const db = getDatabase();
  const row = db.getFirstSync<AppSetting>('SELECT * FROM app_settings WHERE key = ?', [key]);
  return row?.value ?? null;
}

export function setSetting(key: string, value: string): void {
  const db = getDatabase();
  db.runSync(
    'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, value]
  );
}

export function deleteSetting(key: string): void {
  const db = getDatabase();
  db.runSync('DELETE FROM app_settings WHERE key = ?', [key]);
}
