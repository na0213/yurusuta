import { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { AppHeader } from '@/components/layout/AppHeader';
import { SectionHeader } from '@/components/ui';
import {
  BellIcon,
  SunIcon,
  MoonIcon,
  StarIcon,
  SproutIcon,
  GearIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  ExportIcon,
  LockIcon,
  TrashIcon,
} from '@/components/icons';
import {
  requestPermissions,
  scheduleMorningNotification,
  scheduleEveningNotification,
  cancelNotification,
  getMorningConfig,
  getEveningConfig,
  formatTime,
} from '@/utils/notifications';

// ── Custom Switch ─────────────────────────────────────────────────────────

interface CustomSwitchProps {
  value: boolean;
  onValueChange: (val: boolean) => void;
}

function CustomSwitch({ value, onValueChange }: CustomSwitchProps) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: Colors.border, true: Colors.primary }}
      thumbColor={Colors.textWhite}
      ios_backgroundColor={Colors.border}
      style={switchStyles.switchEl}
    />
  );
}

const switchStyles = StyleSheet.create({
  switchEl: {
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
  },
});

// ── Simple Time Picker ────────────────────────────────────────────────────

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

interface SimpleTimePickerProps {
  hour: number;
  minute: number;
  onChangeHour: (h: number) => void;
  onChangeMinute: (m: number) => void;
}

function SimpleTimePicker({ hour, minute, onChangeHour, onChangeMinute }: SimpleTimePickerProps) {
  return (
    <View style={tpStyles.container}>
      <View style={tpStyles.column}>
        <Text style={tpStyles.columnLabel}>時</Text>
        <ScrollView
          style={tpStyles.scrollCol}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          {HOURS.map((h) => (
            <TouchableOpacity
              key={h}
              style={[tpStyles.option, h === hour && tpStyles.optionActive]}
              onPress={() => onChangeHour(h)}
              activeOpacity={0.6}
            >
              <Text
                style={[tpStyles.optionText, h === hour && tpStyles.optionTextActive]}
              >
                {String(h).padStart(2, '0')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <Text style={tpStyles.separator}>:</Text>
      <View style={tpStyles.column}>
        <Text style={tpStyles.columnLabel}>分</Text>
        <ScrollView
          style={tpStyles.scrollCol}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          {MINUTES.map((m) => (
            <TouchableOpacity
              key={m}
              style={[tpStyles.option, m === minute && tpStyles.optionActive]}
              onPress={() => onChangeMinute(m)}
              activeOpacity={0.6}
            >
              <Text
                style={[tpStyles.optionText, m === minute && tpStyles.optionTextActive]}
              >
                {String(m).padStart(2, '0')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const tpStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: 10,
    padding: 12,
    gap: 8,
    marginBottom: 4,
  },
  column: {
    alignItems: 'center',
    gap: 4,
  },
  columnLabel: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
  },
  scrollCol: {
    maxHeight: 140,
    width: 48,
  },
  option: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  optionActive: {
    backgroundColor: Colors.primary,
  },
  optionText: {
    fontFamily: Fonts.displayMedium,
    fontSize: 14,
    color: Colors.text,
  },
  optionTextActive: {
    color: Colors.textWhite,
  },
  separator: {
    fontFamily: Fonts.display,
    fontSize: 20,
    color: Colors.textLight,
    marginTop: 20,
  },
});

// ── Setting Row ───────────────────────────────────────────────────────────

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
}

function SettingRow({ icon, label, subtitle, right, onPress, danger }: SettingRowProps) {
  const Container = onPress ? TouchableOpacity : View;
  return (
    <Container
      style={rowStyles.container}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={rowStyles.left}>
        {icon}
        <View style={rowStyles.textCol}>
          <Text style={[rowStyles.label, danger && rowStyles.dangerLabel]}>
            {label}
          </Text>
          {subtitle ? (
            <Text style={rowStyles.subtitle}>{subtitle}</Text>
          ) : null}
        </View>
      </View>
      {right ? (
        <View style={rowStyles.right}>{right}</View>
      ) : null}
    </Container>
  );
}

const rowStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.text,
  },
  dangerLabel: {
    color: Colors.rose,
  },
  subtitle: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
  },
  right: {
    marginLeft: 8,
  },
});

// ── Notification Section ──────────────────────────────────────────────────

function NotificationSection() {
  const [morningEnabled, setMorningEnabled] = useState(false);
  const [morningHour, setMorningHour] = useState(8);
  const [morningMinute, setMorningMinute] = useState(0);
  const [eveningEnabled, setEveningEnabled] = useState(false);
  const [eveningHour, setEveningHour] = useState(21);
  const [eveningMinute, setEveningMinute] = useState(0);
  const [showMorningPicker, setShowMorningPicker] = useState(false);
  const [showEveningPicker, setShowEveningPicker] = useState(false);

  useEffect(() => {
    const morning = getMorningConfig();
    setMorningEnabled(morning.enabled);
    setMorningHour(morning.hour);
    setMorningMinute(morning.minute);

    const evening = getEveningConfig();
    setEveningEnabled(evening.enabled);
    setEveningHour(evening.hour);
    setEveningMinute(evening.minute);
  }, []);

  const handleMorningToggle = useCallback(async (val: boolean) => {
    if (val) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          '通知の許可が必要です',
          '設定アプリから通知を許可してください。'
        );
        return;
      }
      await scheduleMorningNotification(morningHour, morningMinute);
    } else {
      await cancelNotification('morning');
    }
    setMorningEnabled(val);
  }, [morningHour, morningMinute]);

  const handleEveningToggle = useCallback(async (val: boolean) => {
    if (val) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          '通知の許可が必要です',
          '設定アプリから通知を許可してください。'
        );
        return;
      }
      await scheduleEveningNotification(eveningHour, eveningMinute);
    } else {
      await cancelNotification('evening');
    }
    setEveningEnabled(val);
  }, [eveningHour, eveningMinute]);

  const handleMorningHourChange = useCallback(async (h: number) => {
    setMorningHour(h);
    if (morningEnabled) {
      await scheduleMorningNotification(h, morningMinute);
    }
  }, [morningEnabled, morningMinute]);

  const handleMorningMinuteChange = useCallback(async (m: number) => {
    setMorningMinute(m);
    if (morningEnabled) {
      await scheduleMorningNotification(morningHour, m);
    }
  }, [morningEnabled, morningHour]);

  const handleEveningHourChange = useCallback(async (h: number) => {
    setEveningHour(h);
    if (eveningEnabled) {
      await scheduleEveningNotification(h, eveningMinute);
    }
  }, [eveningEnabled, eveningMinute]);

  const handleEveningMinuteChange = useCallback(async (m: number) => {
    setEveningMinute(m);
    if (eveningEnabled) {
      await scheduleEveningNotification(eveningHour, m);
    }
  }, [eveningEnabled, eveningHour]);

  return (
    <View style={sectionStyles.section}>
      <SectionHeader
        title="通知"
        icon={<BellIcon width={14} height={14} color={Colors.primary} />}
      />

      {/* Morning notification */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setShowMorningPicker(!showMorningPicker)}
      >
        <SettingRow
          icon={<SunIcon width={16} height={16} color={Colors.sun} />}
          label="朝のチャレンジ設定"
          subtitle={morningEnabled ? formatTime(morningHour, morningMinute) : '無効'}
          right={
            <View style={sectionStyles.switchRow}>
              <ChevronDownIcon width={12} height={12} color={Colors.textLight} />
              <CustomSwitch
                value={morningEnabled}
                onValueChange={handleMorningToggle}
              />
            </View>
          }
        />
      </TouchableOpacity>
      {showMorningPicker && (
        <SimpleTimePicker
          hour={morningHour}
          minute={morningMinute}
          onChangeHour={handleMorningHourChange}
          onChangeMinute={handleMorningMinuteChange}
        />
      )}

      {/* Evening notification */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setShowEveningPicker(!showEveningPicker)}
      >
        <SettingRow
          icon={<MoonIcon width={16} height={16} color={Colors.lavender} />}
          label="夜のできたこと記録"
          subtitle={eveningEnabled ? formatTime(eveningHour, eveningMinute) : '無効'}
          right={
            <View style={sectionStyles.switchRow}>
              <ChevronDownIcon width={12} height={12} color={Colors.textLight} />
              <CustomSwitch
                value={eveningEnabled}
                onValueChange={handleEveningToggle}
              />
            </View>
          }
        />
      </TouchableOpacity>
      {showEveningPicker && (
        <SimpleTimePicker
          hour={eveningHour}
          minute={eveningMinute}
          onChangeHour={handleEveningHourChange}
          onChangeMinute={handleEveningMinuteChange}
        />
      )}
    </View>
  );
}

// ── Mandala Section ──────────────────────────────────────────────────────

function MandalaSection() {
  return (
    <View style={sectionStyles.section}>
      <SectionHeader
        title="マンダラ"
        icon={<StarIcon width={14} height={14} color={Colors.primary} />}
      />
      <SettingRow
        icon={<SproutIcon width={16} height={16} color={Colors.green} />}
        label="「なりたい自分」を変更"
        right={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        onPress={() => router.push('/onboarding/mandala-center')}
      />
      <SettingRow
        icon={<StarIcon width={16} height={16} color={Colors.primary} />}
        label="マンダラを編集"
        subtitle="カテゴリ名を8つまとめて見直せます"
        right={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        onPress={() => router.push('/settings/mandala-edit')}
      />
    </View>
  );
}

// ── Theme Section ────────────────────────────────────────────────────────

function ThemeSection() {
  return (
    <View style={sectionStyles.section}>
      <SectionHeader
        title="テーマ"
        icon={<SproutIcon width={14} height={14} color={Colors.primary} />}
      />
      <SettingRow
        icon={<SproutIcon width={16} height={16} color={Colors.green} />}
        label="やる気スイッチを変更"
        right={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        onPress={() => router.push('/onboarding/theme-select')}
      />
    </View>
  );
}

// ── Account Section ──────────────────────────────────────────────────────

function AccountSection() {
  const handleExport = useCallback(() => {
    Alert.alert(
      'データエクスポート',
      'この機能は近日公開予定です。',
      [{ text: 'OK' }]
    );
  }, []);

  const handlePremium = useCallback(() => {
    Alert.alert(
      'プレミアムプラン',
      '近日公開予定です。お楽しみに。',
      [{ text: 'OK' }]
    );
  }, []);

  return (
    <View style={sectionStyles.section}>
      <SectionHeader
        title="アカウント"
        icon={<GearIcon width={14} height={14} color={Colors.primary} />}
      />
      <SettingRow
        icon={<GearIcon width={16} height={16} color={Colors.textLight} />}
        label="プロフィール編集"
        right={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        onPress={() => router.push('/onboarding/profile')}
      />
      <SettingRow
        icon={<ExportIcon width={16} height={16} color={Colors.textLight} />}
        label="データエクスポート"
        right={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        onPress={handleExport}
      />
      <SettingRow
        icon={<LockIcon width={16} height={16} color={Colors.textLight} />}
        label="プレミアムプラン管理"
        subtitle="近日公開"
        right={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        onPress={handlePremium}
      />
    </View>
  );
}

// ── Other Section ────────────────────────────────────────────────────────

function OtherSection() {
  const handleDeleteAccount = useCallback(() => {
    Alert.alert(
      'アカウント削除',
      'すべてのデータが削除されます。この操作は元に戻せません。本当に削除しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除する',
          style: 'destructive',
          onPress: () => {
            Alert.alert('削除完了', 'アカウントが削除されました。');
          },
        },
      ]
    );
  }, []);

  const handlePrivacyPolicy = useCallback(() => {
    Alert.alert(
      'プライバシーポリシー',
      '外部ブラウザで表示する機能は近日公開予定です。',
      [{ text: 'OK' }]
    );
  }, []);

  const handleTerms = useCallback(() => {
    Alert.alert(
      '利用規約',
      '外部ブラウザで表示する機能は近日公開予定です。',
      [{ text: 'OK' }]
    );
  }, []);

  return (
    <View style={sectionStyles.section}>
      <SectionHeader title="その他" />
      <SettingRow
        icon={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        label="プライバシーポリシー"
        right={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        onPress={handlePrivacyPolicy}
      />
      <SettingRow
        icon={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        label="利用規約"
        right={<ChevronRightIcon width={16} height={16} color={Colors.textLight} />}
        onPress={handleTerms}
      />
      <SettingRow
        icon={<TrashIcon width={16} height={16} color={Colors.rose} />}
        label="アカウント削除"
        danger
        onPress={handleDeleteAccount}
      />
    </View>
  );
}

// ── Footer ───────────────────────────────────────────────────────────────

function Footer() {
  return (
    <View style={footerStyles.container}>
      <Text style={footerStyles.disclaimer}>
        本アプリは医療行為・診断を行うものではありません。{'\n'}
        体調に不安がある場合は専門家にご相談ください。
      </Text>
      <Text style={footerStyles.version}>ゆるスタ v1.0.0</Text>
    </View>
  );
}

const footerStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 24,
    paddingBottom: 16,
  },
  disclaimer: {
    fontFamily: Fonts.bodyLight,
    fontSize: 9,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 16,
  },
  version: {
    fontFamily: Fonts.bodyLight,
    fontSize: 8,
    color: Colors.textLight,
  },
});

// ── Section Styles ───────────────────────────────────────────────────────

const sectionStyles = StyleSheet.create({
  section: {
    marginBottom: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});

// ── Main Screen ──────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[mainStyles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader title="設定" showBack onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={mainStyles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(300)}>
          <NotificationSection />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(60)}>
          <MandalaSection />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(120)}>
          <ThemeSection />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(180)}>
          <AccountSection />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(240)}>
          <OtherSection />
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(300).delay(300)}>
          <Footer />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const mainStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: 16,
    paddingBottom: 32,
  },
});
