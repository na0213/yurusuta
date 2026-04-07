import { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, ProgressBar, SectionHeader } from '@/components/ui';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  SproutIcon,
  BriefcaseIcon,
  RunnerIcon,
  BookIcon,
  HeartIcon,
  PaletteIcon,
  CoinIcon,
  LotusIcon,
  HouseIcon,
  ChartIcon,
  CheckCircleIcon,
} from '@/components/icons';
import { useLogStore } from '@/store/useLogStore';
import { useMandalaStore } from '@/store/useMandalaStore';
import { CATEGORY_PRESETS } from '@/constants/categories';
import { getSetting, setSetting } from '@/db/queries';
import type { MonthlyStats } from '@/types';

const ReviewPalette = {
  ink: Colors.text,
  muted: '#6F7887',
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

// ── Helpers ──────────────────────────────────────────────────────────────

const DAY_HEADERS = ['月', '火', '水', '木', '金', '土', '日'] as const;

function todayDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function memoKey(year: number, month: number): string {
  return `memo_${year}_${String(month).padStart(2, '0')}`;
}

interface CategoryIconProps {
  iconName: string;
  color: string;
  size: number;
}

function CategoryIcon({ iconName, color, size }: CategoryIconProps) {
  const props = { width: size, height: size, color };
  switch (iconName) {
    case 'BriefcaseIcon':
      return <BriefcaseIcon {...props} />;
    case 'RunnerIcon':
      return <RunnerIcon {...props} />;
    case 'BookIcon':
      return <BookIcon {...props} />;
    case 'HeartIcon':
      return <HeartIcon {...props} />;
    case 'PaletteIcon':
      return <PaletteIcon {...props} />;
    case 'CoinIcon':
      return <CoinIcon {...props} />;
    case 'LotusIcon':
      return <LotusIcon {...props} />;
    case 'HouseIcon':
      return <HouseIcon {...props} />;
    default:
      return <BriefcaseIcon {...props} />;
  }
}

// ── Calendar Grid ────────────────────────────────────────────────────────

interface CalendarGridProps {
  year: number;
  month: number;
  stats: MonthlyStats;
  onSelectDate: (date: string) => void;
}

function CalendarGrid({ year, month, stats, onSelectDate }: CalendarGridProps) {
  const todayStr = todayDateString();

  const firstDay = new Date(year, month - 1, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month, 0).getDate();

  const calendarMap = useMemo(() => {
    const map = new Map<string, boolean>();
    stats.calendarData.forEach((d) => map.set(d.date, d.isActive));
    return map;
  }, [stats.calendarData]);

  const totalCells = startOffset + daysInMonth;
  const rows = Math.ceil(totalCells / 7);

  const today = new Date();
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth() + 1;

  return (
    <View style={calStyles.container}>
      <View style={calStyles.headerRow}>
        {DAY_HEADERS.map((day) => (
          <View key={day} style={calStyles.headerCell}>
            <Text style={calStyles.headerText}>{day}</Text>
          </View>
        ))}
      </View>

      {Array.from({ length: rows }).map((_, rowIdx) => (
        <View key={rowIdx} style={calStyles.row}>
          {Array.from({ length: 7 }).map((__, colIdx) => {
            const cellIdx = rowIdx * 7 + colIdx;
            const dayNum = cellIdx - startOffset + 1;

            if (dayNum < 1 || dayNum > daysInMonth) {
              return <View key={colIdx} style={calStyles.cell} />;
            }

            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const isActiveDay = calendarMap.get(dateStr) ?? false;
            const isToday = dateStr === todayStr;
            const isFuture = isCurrentMonth && dayNum > today.getDate();

            let cellBg: string = ReviewPalette.paper;
            let textColor: string = ReviewPalette.ink;
            let borderColor: string = 'transparent';

            if (isToday) {
              borderColor = ReviewPalette.amber;
            } else if (isFuture) {
              textColor = ReviewPalette.muted;
            }

            if (isActiveDay) {
              cellBg = ReviewPalette.cream;
              textColor = ReviewPalette.ink;
            }

            return (
              <View key={colIdx} style={calStyles.cell}>
                <TouchableOpacity
                  style={[
                    calStyles.cellInner,
                    { backgroundColor: cellBg, borderColor },
                    isFuture && !isToday && calStyles.cellFuture,
                  ]}
                  activeOpacity={isFuture ? 1 : 0.7}
                  disabled={isFuture}
                  onPress={() => onSelectDate(dateStr)}
                >
                  <Text
                    style={[
                      calStyles.cellText,
                      { color: textColor },
                      isToday && calStyles.todayText,
                      isActiveDay && calStyles.activeText,
                    ]}
                  >
                    {dayNum}
                  </Text>
                  {isActiveDay && <View style={calStyles.activeDot} />}
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      ))}

      <View style={calStyles.legend}>
        <View style={calStyles.legendItem}>
          <View style={[calStyles.legendDot, { backgroundColor: ReviewPalette.cream }]} />
          <Text style={calStyles.legendText}>できた日</Text>
        </View>
        <View style={calStyles.legendItem}>
          <View style={[calStyles.legendRing, { borderColor: ReviewPalette.amber }]} />
          <Text style={calStyles.legendText}>今日</Text>
        </View>
      </View>
    </View>
  );
}

const calStyles = StyleSheet.create({
  container: { gap: 2 },
  headerRow: { flexDirection: 'row', marginBottom: 4 },
  headerCell: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  headerText: { fontFamily: Fonts.bodyLight, fontSize: 8, color: ReviewPalette.muted },
  row: { flexDirection: 'row' },
  cell: { flex: 1, aspectRatio: 1, padding: 2 },
  cellInner: {
    flex: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: ReviewPalette.sand,
  },
  cellFuture: { opacity: 0.3 },
  cellText: { fontFamily: Fonts.body, fontSize: 11 },
  todayText: {
    fontFamily: Fonts.displayMedium,
  },
  activeText: {
    fontFamily: Fonts.displayMedium,
  },
  activeDot: {
    position: 'absolute',
    bottom: 4,
    width: 5,
    height: 5,
    borderRadius: 999,
    backgroundColor: Colors.rose,
  },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5, position: 'relative' },
  legendRing: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
  },
  legendText: { fontFamily: Fonts.bodyLight, fontSize: 9, color: ReviewPalette.muted },
});

// ── Calendar Summary ────────────────────────────────────────────────────

function CalendarSummary({ stats }: { stats: MonthlyStats }) {
  return (
    <Text style={summaryStyles.text}>
      {stats.totalDays}日中{stats.daysActive}日できた日がありました
      {'  '}
      <Text style={summaryStyles.note}>
        ※「連続」ではなく「累計」を大事にしています
      </Text>
    </Text>
  );
}

const summaryStyles = StyleSheet.create({
  text: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.primaryDark,
    textAlign: 'center',
  },
  note: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: ReviewPalette.muted,
  },
});

function ActivitySummaryChips({ stats }: { stats: MonthlyStats }) {
  return (
    <View style={chipStyles.row}>
      <View style={[chipStyles.chip, chipStyles.mintChip]}>
        <Text style={[chipStyles.value, chipStyles.darkValue]}>{stats.daysActive}日</Text>
        <Text style={chipStyles.label}>できた日</Text>
      </View>
      <View style={[chipStyles.chip, chipStyles.greenChip]}>
        <Text style={[chipStyles.value, chipStyles.darkValue]}>{stats.totalActions}回</Text>
        <Text style={chipStyles.label}>記録の合計</Text>
      </View>
      <View style={[chipStyles.chip, chipStyles.amberChip]}>
        <Text style={[chipStyles.value, chipStyles.darkValue]}>{stats.totalDays - stats.daysActive}日</Text>
        <Text style={chipStyles.label}>お休みの日</Text>
      </View>
    </View>
  );
}

const chipStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 2,
    borderWidth: 1,
  },
  mintChip: {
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
    fontSize: 15,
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

interface DayDetailModalProps {
  visible: boolean;
  dateText: string;
  challengeItems: string[];
  workItems: string[];
  doneLogItems: string[];
  mood: 1 | 2 | 3 | 4 | 5 | null;
  onClose: () => void;
}

function getMoodLabel(mood: 1 | 2 | 3 | 4 | 5): string {
  switch (mood) {
    case 1:
      return 'つらい';
    case 2:
      return 'ふつう';
    case 3:
      return 'まあまあ';
    case 4:
      return 'いい感じ';
    case 5:
      return '最高！';
    default:
      return '';
  }
}

function DayDetailModal({
  visible,
  dateText,
  challengeItems,
  workItems,
  doneLogItems,
  mood,
  onClose,
}: DayDetailModalProps) {
  const sections = [
    { title: 'ゆるチャレンジ', items: challengeItems },
    { title: '気持ちを整えたこと', items: workItems },
    { title: 'できたことメモ', items: doneLogItems },
  ].filter((section) => section.items.length > 0);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={modalStyles.overlay}>
        <TouchableOpacity style={modalStyles.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={modalStyles.sheet}>
          <Text style={modalStyles.title}>{dateText}</Text>
          <Text style={modalStyles.subtitle}>その日にできたこと</Text>
          {mood != null && (
            <View style={modalStyles.moodRow}>
              <Text style={modalStyles.moodLabel}>その日の気分</Text>
              <Text style={modalStyles.moodValue}>{getMoodLabel(mood)}</Text>
            </View>
          )}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={modalStyles.content}>
            {sections.length > 0 ? (
              sections.map((section) => (
                <View key={section.title} style={modalStyles.section}>
                  <Text style={modalStyles.sectionTitle}>{section.title}</Text>
                  {section.items.map((item, index) => (
                    <View key={`${section.title}-${index}`} style={modalStyles.itemRow}>
                      <View style={modalStyles.itemDot} />
                      <Text style={modalStyles.itemText}>{item}</Text>
                    </View>
                  ))}
                </View>
              ))
            ) : (
              <Text style={modalStyles.emptyText}>この日はまだ記録がありません。</Text>
            )}
          </ScrollView>
          <TouchableOpacity onPress={onClose} activeOpacity={0.7} style={modalStyles.closeButton}>
            <Text style={modalStyles.closeText}>閉じる</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(58, 53, 48, 0.28)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    backgroundColor: ReviewPalette.paper,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
    maxHeight: '72%',
    gap: 4,
    borderTopWidth: 1,
    borderColor: ReviewPalette.sand,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: ReviewPalette.ink,
  },
  subtitle: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: ReviewPalette.muted,
    marginBottom: 8,
  },
  moodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primaryLighter,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  moodLabel: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: ReviewPalette.muted,
  },
  moodValue: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: Colors.primaryDark,
  },
  content: {
    gap: 14,
    paddingBottom: 8,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: ReviewPalette.amber,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  itemDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: ReviewPalette.moss,
    marginTop: 6,
  },
  itemText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: ReviewPalette.ink,
    lineHeight: 20,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: ReviewPalette.muted,
    lineHeight: 20,
  },
  closeButton: {
    alignSelf: 'center',
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  closeText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: ReviewPalette.amber,
  },
});

// ── Monthly Memo ────────────────────────────────────────────────────────

interface MonthlyMemoProps {
  year: number;
  month: number;
}

interface MonthlyMemoEntry {
  id: string;
  text: string;
  createdAt: string;
}

function parseMonthlyMemos(raw: string | null): MonthlyMemoEntry[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as MonthlyMemoEntry[];
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item): item is MonthlyMemoEntry =>
        typeof item.id === 'string' &&
        typeof item.text === 'string' &&
        typeof item.createdAt === 'string'
    );
  } catch {
    return [];
  }
}

function formatMemoDate(dateString: string): string {
  const date = new Date(dateString);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function MonthlyMemo({ year, month }: MonthlyMemoProps) {
  const key = memoKey(year, month);
  const [text, setText] = useState('');
  const [entries, setEntries] = useState<MonthlyMemoEntry[]>(() => parseMonthlyMemos(getSetting(key)));
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleChange = useCallback((val: string) => {
    setText(val);
  }, []);

  const handleSave = useCallback(() => {
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      return;
    }

    const nextEntries: MonthlyMemoEntry[] = editingId
      ? entries.map((entry) =>
          entry.id === editingId
            ? { ...entry, text: trimmed }
            : entry
        )
      : [
          {
            id: `${Date.now()}`,
            text: trimmed,
            createdAt: new Date().toISOString(),
          },
          ...entries,
        ];

    setSetting(key, JSON.stringify(nextEntries));
    setEntries(nextEntries);
    setText('');
    setEditingId(null);
  }, [editingId, entries, key, text]);

  const canSave = text.trim().length > 0;

  const visibleEntries = entries.slice(0, 8);

  const handleEdit = useCallback((entry: MonthlyMemoEntry) => {
    setText(entry.text);
    setEditingId(entry.id);
  }, []);

  const handleDelete = useCallback((entryId: string) => {
    Alert.alert(
      'メモを削除',
      'このメモを削除しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除する',
          style: 'destructive',
          onPress: () => {
            const nextEntries = entries.filter((entry) => entry.id !== entryId);
            setEntries(nextEntries);
            setSetting(key, JSON.stringify(nextEntries));
            if (editingId === entryId) {
              setEditingId(null);
              setText('');
            }
          },
        },
      ]
    );
  }, [editingId, entries, key]);

  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setText('');
  }, []);

  // Reload memo when month changes
  const currentKey = memoKey(year, month);
  if (currentKey !== key) {
    // This is handled by the parent re-rendering with new year/month
  }

  return (
    <Card style={memoStyles.card}>
      <View style={memoStyles.labelRow}>
        <Text style={memoStyles.label}>今月のひとことメモ</Text>
        <Text style={memoStyles.limitText}>最大120文字</Text>
      </View>
      <TextInput
        style={memoStyles.input}
        value={text}
        onChangeText={handleChange}
        placeholder="今月の気づき、感じたことを短く残す"
        placeholderTextColor={Colors.textLight}
        multiline
        maxLength={120}
      />
      <TouchableOpacity
        style={[memoStyles.saveBtn, !canSave && memoStyles.saveBtnDisabled]}
        onPress={handleSave}
        activeOpacity={0.7}
        disabled={!canSave}
      >
        <CheckCircleIcon width={12} height={12} color={Colors.primaryDark} />
        <Text style={memoStyles.saveBtnText}>{editingId ? '更新する' : '保存する'}</Text>
      </TouchableOpacity>
      {editingId && (
        <TouchableOpacity style={memoStyles.cancelEditBtn} onPress={handleCancelEdit} activeOpacity={0.7}>
          <Text style={memoStyles.cancelEditText}>編集をやめる</Text>
        </TouchableOpacity>
      )}

      {visibleEntries.length > 0 && (
        <View style={memoStyles.memoList}>
          {visibleEntries.map((entry) => (
            <View key={entry.id} style={memoStyles.memoItem}>
              <View style={memoStyles.memoMetaRow}>
                <Text style={memoStyles.memoDate}>{formatMemoDate(entry.createdAt)}</Text>
                <View style={memoStyles.memoActions}>
                  <TouchableOpacity onPress={() => handleEdit(entry)} activeOpacity={0.7}>
                    <Text style={memoStyles.memoActionText}>編集</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(entry.id)} activeOpacity={0.7}>
                    <Text style={memoStyles.memoDeleteText}>削除</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={memoStyles.memoText}>{entry.text}</Text>
            </View>
          ))}
        </View>
      )}
      {entries.length === 0 && (
        <Text style={memoStyles.emptyText}>
          今月の空気感を、短い言葉で残しておけます。
        </Text>
      )}
    </Card>
  );
}

const memoStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.roseLight,
    borderWidth: 1,
    borderColor: Colors.rose,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  label: {
    fontFamily: Fonts.displayMedium,
    fontSize: 12,
    color: ReviewPalette.ink,
  },
  limitText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: ReviewPalette.muted,
  },
  input: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: ReviewPalette.ink,
    borderWidth: 1.5,
    borderColor: ReviewPalette.sand,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 64,
    textAlignVertical: 'top',
    lineHeight: 20,
    backgroundColor: ReviewPalette.paper,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 4,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: Colors.primaryLight,
  },
  saveBtnDisabled: {
    opacity: 0.45,
  },
  saveBtnText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 11,
    color: Colors.primaryDark,
  },
  cancelEditBtn: {
    alignSelf: 'flex-end',
    marginTop: 6,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  cancelEditText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: ReviewPalette.muted,
  },
  memoList: {
    gap: 8,
    marginTop: 12,
  },
  memoItem: {
    backgroundColor: ReviewPalette.paper,
    borderWidth: 1,
    borderColor: ReviewPalette.sand,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  memoMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  memoDate: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: ReviewPalette.muted,
  },
  memoActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  memoActionText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.primaryDark,
  },
  memoDeleteText: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.rose,
  },
  memoText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: ReviewPalette.ink,
    lineHeight: 19,
  },
  emptyText: {
    marginTop: 12,
    fontFamily: Fonts.bodyLight,
    fontSize: 10,
    color: ReviewPalette.muted,
  },
});

// ── Category Breakdown Card ─────────────────────────────────────────────

function CategoryBreakdownCard() {
  const getActiveCategories = useMandalaStore((s) => s.getActiveCategories);
  const getActionsByCategory = useMandalaStore((s) => s.getActionsByCategory);
  const activeCategories = getActiveCategories();

  const categoryData = activeCategories.map((cat) => {
    const preset = CATEGORY_PRESETS.find((p) => p.id === cat.preset_id);
    const actions = getActionsByCategory(cat.id);
    const totalCompleted = actions.reduce((sum, a) => sum + a.total_completed, 0);
    return { category: cat, preset, totalCompleted };
  });

  const maxCompleted = Math.max(1, ...categoryData.map((d) => d.totalCompleted));

  if (categoryData.length === 0) return null;

  return (
    <Card style={catStyles.card}>
      <Text style={catStyles.title}>領域別の動き</Text>
      {categoryData.map((data) => {
        if (!data.preset) return null;
        return (
          <View key={data.category.id} style={catStyles.row}>
            <View style={catStyles.rowLeft}>
              <CategoryIcon iconName={data.preset.iconName} color={data.preset.color} size={14} />
              <Text style={catStyles.catName}>{data.category.custom_name || data.preset.name}</Text>
            </View>
            <View style={catStyles.barWrap}>
              <ProgressBar progress={data.totalCompleted / maxCompleted} color={data.preset.color} height={5} />
            </View>
            <Text style={catStyles.countText}>{data.totalCompleted}回</Text>
          </View>
        );
      })}
    </Card>
  );
}

const catStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.primaryLighter,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  title: { fontFamily: Fonts.displayMedium, fontSize: 12, color: ReviewPalette.ink, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5, gap: 8 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 4, width: 66 },
  catName: { fontFamily: Fonts.body, fontSize: 10, color: ReviewPalette.ink },
  barWrap: { flex: 1 },
  countText: { fontFamily: Fonts.bodyLight, fontSize: 9, color: ReviewPalette.muted, width: 30, textAlign: 'right' },
});

// ── Feedback Card ────────────────────────────────────────────────────────

function FeedbackCard({ stats }: { stats: MonthlyStats }) {
  const generateFeedback = useLogStore((s) => s.generateFeedback);
  const feedback = generateFeedback(stats);

  return (
    <Card style={fbStyles.card}>
      <View style={fbStyles.container}>
        <SproutIcon width={14} height={14} color={Colors.green} />
        <Text style={fbStyles.text}>{feedback}</Text>
      </View>
    </Card>
  );
}

const fbStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.lavenderLight,
    borderWidth: 1,
    borderColor: Colors.lavender,
  },
  container: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  text: { flex: 1, fontFamily: Fonts.body, fontSize: 11, color: ReviewPalette.ink, lineHeight: 20 },
});

// ── Month Switcher ───────────────────────────────────────────────────────

interface MonthSwitcherProps {
  year: number;
  month: number;
  onPrev: () => void;
  onNext: () => void;
  canGoNext: boolean;
}

function MonthSwitcher({ year, month, onPrev, onNext, canGoNext }: MonthSwitcherProps) {
  return (
    <View style={msStyles.container}>
      <TouchableOpacity onPress={onPrev} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} activeOpacity={0.6}>
        <ChevronLeftIcon width={18} height={18} color={Colors.text} />
      </TouchableOpacity>
      <Text style={msStyles.text}>{year}年{month}月</Text>
      <TouchableOpacity onPress={onNext} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} activeOpacity={0.6} disabled={!canGoNext}>
        <ChevronRightIcon width={18} height={18} color={canGoNext ? Colors.text : Colors.border} />
      </TouchableOpacity>
    </View>
  );
}

const msStyles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 8 },
  text: { fontFamily: Fonts.display, fontSize: 14, color: ReviewPalette.ink, minWidth: 100, textAlign: 'center' },
});

// ── Main Screen ──────────────────────────────────────────────────────────

export default function ReviewScreen() {
  const getMonthlyStats = useLogStore((s) => s.getMonthlyStats);
  const getReviewDayDetail = useLogStore((s) => s.getReviewDayDetail);
  const insets = useSafeAreaInsets();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Reload memo when month changes
  const [memoRevision, setMemoRevision] = useState(0);

  const stats = useMemo(
    () => getMonthlyStats(year, month),
    [year, month, getMonthlyStats]
  );

  const selectedDayDetail = selectedDate ? getReviewDayDetail(selectedDate) : null;

  const formatSelectedDate = (date: string) => {
    const [selectedYear, selectedMonth, selectedDay] = date.split('-');
    return `${selectedYear}年${Number(selectedMonth)}月${Number(selectedDay)}日`;
  };

  const handlePrevMonth = useCallback(() => {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
    setMemoRevision((r) => r + 1);
  }, [month]);

  const handleNextMonth = useCallback(() => {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
    setMemoRevision((r) => r + 1);
  }, [month]);

  const canGoNext =
    year < now.getFullYear() ||
    (year === now.getFullYear() && month < now.getMonth() + 1);

  return (
    <View style={[mStyles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader title="振り返り" />
      <ScrollView
        contentContainerStyle={mStyles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Week Review link */}
        <Animated.View entering={FadeInDown.duration(300)}>
          <SectionHeader
            title="月間ログ"
            icon={<ChartIcon width={14} height={14} color={Colors.primary} />}
            action={{
              label: '週次ふりかえり →',
              onPress: () => router.push('/review/weekly'),
            }}
          />
        </Animated.View>

        <MonthSwitcher
          year={year}
          month={month}
          onPrev={handlePrevMonth}
          onNext={handleNextMonth}
          canGoNext={canGoNext}
        />

        <Animated.View entering={FadeInDown.duration(300).delay(40)}>
          <ActivitySummaryChips stats={stats} />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(50)}>
          <CalendarGrid
            year={year}
            month={month}
            stats={stats}
            onSelectDate={setSelectedDate}
          />
        </Animated.View>

        {/* Calendar summary (replaces stats card) */}
        <Animated.View entering={FadeInDown.duration(300).delay(80)}>
          <CalendarSummary stats={stats} />
        </Animated.View>

        {/* Category Breakdown */}
        <Animated.View entering={FadeInDown.duration(300).delay(150)}>
          <CategoryBreakdownCard />
        </Animated.View>

        {/* Feedback Card */}
        <Animated.View entering={FadeInDown.duration(300).delay(200)}>
          <FeedbackCard stats={stats} />
        </Animated.View>

        {/* Monthly memo */}
        <Animated.View entering={FadeInDown.duration(300).delay(240)}>
          <MonthlyMemo key={`${year}-${month}-${memoRevision}`} year={year} month={month} />
        </Animated.View>
      </ScrollView>

      <DayDetailModal
        visible={selectedDayDetail != null}
        dateText={selectedDate ? formatSelectedDate(selectedDate) : ''}
        challengeItems={selectedDayDetail?.challengeItems ?? []}
        workItems={selectedDayDetail?.workItems ?? []}
        doneLogItems={selectedDayDetail?.doneLogItems ?? []}
        mood={selectedDayDetail?.mood ?? null}
        onClose={() => setSelectedDate(null)}
      />
    </View>
  );
}

const mStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
});
