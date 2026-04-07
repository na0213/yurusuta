import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { getSetting, setSetting } from '@/db/queries';

// ── Types ────────────────────────────────────────────────────────────────

export type NotificationType = 'morning' | 'evening';

interface NotificationConfig {
  hour: number;
  minute: number;
  enabled: boolean;
}

// ── Settings Keys ────────────────────────────────────────────────────────

const SETTING_KEYS = {
  morning_enabled: 'notification_morning_enabled',
  morning_hour: 'notification_morning_hour',
  morning_minute: 'notification_morning_minute',
  evening_enabled: 'notification_evening_enabled',
  evening_hour: 'notification_evening_hour',
  evening_minute: 'notification_evening_minute',
} as const;

// ── Default Values ───────────────────────────────────────────────────────

const DEFAULT_MORNING_HOUR = 8;
const DEFAULT_MORNING_MINUTE = 0;
const DEFAULT_EVENING_HOUR = 21;
const DEFAULT_EVENING_MINUTE = 0;

// ── Notification Content ─────────────────────────────────────────────────

const MORNING_NOTIFICATION = {
  title: 'ゆるスタ',
  body: 'もし余裕があったら、今日のゆるチャレンジを1つだけ決めませんか？',
};

const EVENING_NOTIFICATION = {
  title: 'ゆるスタ',
  body: 'できる範囲で、今日のできたことを記録してみませんか？',
};

const EVENING_NO_CHALLENGE_NOTIFICATION = {
  title: 'ゆるスタ',
  body: '今日はゆるチャレンジをしなかった日。それでも大丈夫。\nもし余裕があったら、自分責めリセットをやってみませんか？',
};

// ── Permission ───────────────────────────────────────────────────────────

export async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// ── Configure Handler ────────────────────────────────────────────────────

export function configureNotifications(): void {
  if (Platform.OS === 'web') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

// ── Schedule ─────────────────────────────────────────────────────────────

export async function scheduleMorningNotification(
  hour: number,
  minute: number
): Promise<void> {
  if (Platform.OS === 'web') return;
  // Cancel existing morning notifications first
  await cancelNotification('morning');

  await Notifications.scheduleNotificationAsync({
    content: MORNING_NOTIFICATION,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
    identifier: 'morning_challenge',
  });

  // Persist settings
  setSetting(SETTING_KEYS.morning_enabled, '1');
  setSetting(SETTING_KEYS.morning_hour, String(hour));
  setSetting(SETTING_KEYS.morning_minute, String(minute));
}

export async function scheduleEveningNotification(
  hour: number,
  minute: number
): Promise<void> {
  if (Platform.OS === 'web') return;
  // Cancel existing evening notifications first
  await cancelNotification('evening');

  // Use standard evening notification (dynamic content would require
  // background task; for MVP we use the gentler phrasing)
  await Notifications.scheduleNotificationAsync({
    content: EVENING_NOTIFICATION,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
    identifier: 'evening_done_log',
  });

  // Persist settings
  setSetting(SETTING_KEYS.evening_enabled, '1');
  setSetting(SETTING_KEYS.evening_hour, String(hour));
  setSetting(SETTING_KEYS.evening_minute, String(minute));
}

// ── Cancel ───────────────────────────────────────────────────────────────

export async function cancelNotification(type: NotificationType): Promise<void> {
  if (Platform.OS === 'web') return;
  const identifier = type === 'morning' ? 'morning_challenge' : 'evening_done_log';
  await Notifications.cancelScheduledNotificationAsync(identifier);

  const enabledKey = type === 'morning' ? SETTING_KEYS.morning_enabled : SETTING_KEYS.evening_enabled;
  setSetting(enabledKey, '0');
}

// ── Get Config ───────────────────────────────────────────────────────────

export function getMorningConfig(): NotificationConfig {
  const enabled = getSetting(SETTING_KEYS.morning_enabled) === '1';
  const hour = parseInt(getSetting(SETTING_KEYS.morning_hour) ?? String(DEFAULT_MORNING_HOUR), 10);
  const minute = parseInt(getSetting(SETTING_KEYS.morning_minute) ?? String(DEFAULT_MORNING_MINUTE), 10);
  return { enabled, hour, minute };
}

export function getEveningConfig(): NotificationConfig {
  const enabled = getSetting(SETTING_KEYS.evening_enabled) === '1';
  const hour = parseInt(getSetting(SETTING_KEYS.evening_hour) ?? String(DEFAULT_EVENING_HOUR), 10);
  const minute = parseInt(getSetting(SETTING_KEYS.evening_minute) ?? String(DEFAULT_EVENING_MINUTE), 10);
  return { enabled, hour, minute };
}

// ── Get Scheduled ────────────────────────────────────────────────────────

export async function getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  if (Platform.OS === 'web') return [];
  return Notifications.getAllScheduledNotificationsAsync();
}

// ── Format Time ──────────────────────────────────────────────────────────

export function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
