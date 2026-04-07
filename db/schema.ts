import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';

// Web では expo-sqlite が動作しないため、no-op モックを返す
const webMock = {
  runSync: () => undefined,
  execSync: () => undefined,
  getFirstSync: <T>() => null as T | null,
  getAllSync: <T>() => [] as T[],
} as unknown as SQLite.SQLiteDatabase;

let db: SQLite.SQLiteDatabase | null = null;

export function getDatabase(): SQLite.SQLiteDatabase {
  if (Platform.OS === 'web') return webMock;
  if (!db) {
    db = SQLite.openDatabaseSync('yurusuta.db');
  }
  return db;
}

const CREATE_USERS_TABLE = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    nickname TEXT NOT NULL,
    age_range TEXT,
    concerns TEXT DEFAULT '[]',
    created_at TEXT NOT NULL,
    onboarding_completed INTEGER DEFAULT 0
  );
`;

const CREATE_MANDALA_TABLE = `
  CREATE TABLE IF NOT EXISTS mandala (
    id TEXT PRIMARY KEY,
    center_text TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`;

const CREATE_MANDALA_CATEGORIES_TABLE = `
  CREATE TABLE IF NOT EXISTS mandala_categories (
    id TEXT PRIMARY KEY,
    mandala_id TEXT NOT NULL,
    preset_id TEXT NOT NULL,
    custom_name TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (mandala_id) REFERENCES mandala(id)
  );
`;

const CREATE_MANDALA_ACTIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS mandala_actions (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    text TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    total_completed INTEGER NOT NULL DEFAULT 0,
    last_completed_at TEXT,
    FOREIGN KEY (category_id) REFERENCES mandala_categories(id)
  );
`;

const CREATE_DAILY_CHALLENGES_TABLE = `
  CREATE TABLE IF NOT EXISTS daily_challenges (
    id TEXT PRIMARY KEY,
    action_id TEXT NOT NULL,
    date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    completed_at TEXT,
    note TEXT,
    FOREIGN KEY (action_id) REFERENCES mandala_actions(id)
  );
`;

const CREATE_MENTAL_WORKS_TABLE = `
  CREATE TABLE IF NOT EXISTS mental_works (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '{}',
    points_awarded REAL NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`;

const CREATE_DONE_LOGS_TABLE = `
  CREATE TABLE IF NOT EXISTS done_logs (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    items TEXT NOT NULL DEFAULT '[]',
    mood INTEGER NOT NULL DEFAULT 3,
    created_at TEXT NOT NULL
  );
`;

const CREATE_GARDEN_STATE_TABLE = `
  CREATE TABLE IF NOT EXISTS garden_state (
    id TEXT PRIMARY KEY,
    theme TEXT NOT NULL DEFAULT 'plant',
    total_points REAL NOT NULL DEFAULT 0,
    current_stage INTEGER NOT NULL DEFAULT 0,
    current_item_id TEXT NOT NULL DEFAULT 'tulip',
    collection TEXT NOT NULL DEFAULT '[]',
    badges TEXT NOT NULL DEFAULT '[]',
    self_reset_count INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );
`;

const CREATE_APP_SETTINGS_TABLE = `
  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`;

export function initDatabase(): void {
  if (Platform.OS === 'web') return;
  const database = getDatabase();
  database.execSync(CREATE_USERS_TABLE);
  database.execSync(CREATE_MANDALA_TABLE);
  database.execSync(CREATE_MANDALA_CATEGORIES_TABLE);
  database.execSync(CREATE_MANDALA_ACTIONS_TABLE);
  database.execSync(CREATE_DAILY_CHALLENGES_TABLE);
  database.execSync(CREATE_MENTAL_WORKS_TABLE);
  database.execSync(CREATE_DONE_LOGS_TABLE);
  database.execSync(CREATE_GARDEN_STATE_TABLE);
  database.execSync(CREATE_APP_SETTINGS_TABLE);

  // Migration: add goal_text and is_achieved to mandala_categories
  try {
    database.execSync('ALTER TABLE mandala_categories ADD COLUMN goal_text TEXT');
  } catch {
    // Column already exists
  }
  try {
    database.execSync('ALTER TABLE mandala_categories ADD COLUMN is_achieved INTEGER DEFAULT 0');
  } catch {
    // Column already exists
  }
}
