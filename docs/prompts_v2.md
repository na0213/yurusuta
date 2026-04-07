# ゆるスタ（YuruSta）— Claude Code 実装プロンプト集 v2

## 技術スタック
- **Framework**: React Native + Expo (SDK 52+)
- **Language**: TypeScript
- **State管理**: Zustand
- **データ保存**: expo-sqlite（メインDB）+ AsyncStorage（設定のみ）
- **ナビゲーション**: Expo Router (file-based routing)
- **UI**: React Native StyleSheet + カスタムコンポーネント
- **アイコン**: SVGアイコン（react-native-svg + カスタムSVGコンポーネント）※絵文字は使わない
- **アニメーション**: React Native Reanimated 3
- **画像アセット**: 植物/ペットの成長段階ごとのPNG画像（@2x/@3x対応）
- **通知**: expo-notifications
- **課金（将来）**: RevenueCat (react-native-purchases)
- **フォント**: expo-font（Zen Maru Gothic + Noto Sans JP）
- **ビルド**: EAS Build

---

## Step 0: プロジェクトセットアップ & 基盤

```
ゆるスタ（YuruSta）のReact Native Expoプロジェクトを作成してください。

## 技術要件
- Expo SDK 52+, expo-router, TypeScript
- 依存パッケージ: zustand, expo-sqlite, @react-native-async-storage/async-storage, react-native-reanimated, react-native-svg, expo-notifications, expo-font, expo-image

## プロジェクト構造
```
yurusuta/
├── app/
│   ├── _layout.tsx              # ルートレイアウト（フォント読込、DB初期化、オンボーディング判定）
│   ├── (tabs)/
│   │   ├── _layout.tsx          # タブレイアウト（カスタムタブバー）
│   │   ├── index.tsx            # ホーム
│   │   ├── challenge.tsx        # ゆるチャレンジ
│   │   ├── garden.tsx           # ガーデン（ゲーミフィケーション）
│   │   ├── log.tsx              # ログ&振り返り
│   │   └── settings.tsx         # 設定
│   ├── onboarding/
│   │   ├── _layout.tsx          # オンボーディングレイアウト（ヘッダー: 戻るボタン + ステップ表示）
│   │   ├── welcome.tsx
│   │   ├── profile.tsx
│   │   ├── mandala-center.tsx
│   │   ├── mandala-categories.tsx
│   │   ├── mandala-actions.tsx
│   │   ├── mandala-complete.tsx
│   │   └── theme-select.tsx
│   ├── work/
│   │   ├── _layout.tsx          # ワークレイアウト（ヘッダー: 戻るボタン + タイトル）
│   │   ├── self-reset.tsx
│   │   ├── done-log.tsx
│   │   └── tomorrow.tsx
│   └── review/
│       └── weekly.tsx           # 週次振り返り（モーダル表示）
├── components/
│   ├── ui/                      # 共通UI
│   ├── icons/                   # SVGアイコンコンポーネント
│   ├── layout/                  # ヘッダー、タブバー
│   ├── mandala/                 # マンダラ関連
│   ├── garden/                  # ゲーミフィケーション関連
│   └── work/                    # メンタルワーク関連
├── store/                       # Zustand stores
├── db/                          # SQLiteスキーマ&クエリ
├── constants/                   # 色、フォント、カテゴリ、植物データ等
├── types/
├── utils/
└── assets/
    ├── fonts/
    ├── icons/                   # SVGアイコン素材（ソースファイル）
    └── images/
        ├── plants/              # 植物成長画像 (stage_0.png 〜 stage_5.png × 各植物)
        ├── pets/                # ペット成長画像
        ├── japan/               # 都道府県イラスト
        └── badges/              # バッジ画像
```

## カラーパレット（constants/colors.ts）
```typescript
export const Colors = {
  primary: '#B8860B',
  primaryLight: '#E8D5A0',
  primaryLighter: '#F9F2E0',
  primaryDark: '#8B6914',
  green: '#6B9E6B',
  greenLight: '#C8E0C8',
  greenDark: '#4A7A4A',
  lavender: '#9E8EBE',
  lavenderLight: '#D8D0E8',
  rose: '#C98B8B',
  roseLight: '#F0D8D8',
  sky: '#7CA8C4',
  skyLight: '#C8DDE8',
  sun: '#D4A843',
  sunLight: '#F5E8C0',
  text: '#3A3530',
  textLight: '#9A9088',
  textWhite: '#FFFFFF',
  background: '#F7F5F0',
  card: '#FFFFFF',
  border: '#E8E2D8',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#E8E2D8',
  tabBarActive: '#B8860B',
  tabBarInactive: '#9A9088',
} as const;
```

## フォント設定（constants/fonts.ts）
```typescript
export const Fonts = {
  display: 'ZenMaruGothic-Bold',       // 見出し・ボタン
  displayMedium: 'ZenMaruGothic-Medium', // サブ見出し
  body: 'NotoSansJP-Regular',           // 本文
  bodyLight: 'NotoSansJP-Light',        // 補足テキスト
} as const;
```

## SVGアイコンシステム（components/icons/）

絵文字は一切使わず、全てSVGアイコンコンポーネントとして実装。
以下のアイコンをreact-native-svgで作成:

```typescript
// components/icons/index.ts - 全アイコンのエクスポート
// 各アイコンは width, height, color を props として受け取る

// ナビゲーション用
export { default as HomeIcon } from './HomeIcon';           // 家のアイコン
export { default as TargetIcon } from './TargetIcon';       // ターゲット/的のアイコン
export { default as SproutIcon } from './SproutIcon';       // 芽のアイコン（ガーデン）
export { default as ChartIcon } from './ChartIcon';         // 棒グラフのアイコン
export { default as GearIcon } from './GearIcon';           // 歯車のアイコン

// カテゴリ用
export { default as BriefcaseIcon } from './BriefcaseIcon'; // 仕事
export { default as RunnerIcon } from './RunnerIcon';       // 健康
export { default as BookIcon } from './BookIcon';           // 学び
export { default as HeartIcon } from './HeartIcon';         // 人間関係
export { default as PaletteIcon } from './PaletteIcon';     // 趣味
export { default as CoinIcon } from './CoinIcon';           // お金
export { default as LotusIcon } from './LotusIcon';         // 心
export { default as HouseIcon } from './HouseIcon';         // 暮らし

// アクション用
export { default as CheckCircleIcon } from './CheckCircleIcon';
export { default as PlusIcon } from './PlusIcon';
export { default as ChevronRightIcon } from './ChevronRightIcon';
export { default as ChevronLeftIcon } from './ChevronLeftIcon';
export { default as CloseIcon } from './CloseIcon';
export { default as StarIcon } from './StarIcon';           // なりたい自分（中心）
export { default as FlowerIcon } from './FlowerIcon';       // できたこと
export { default as ShieldHeartIcon } from './ShieldHeartIcon'; // 自分責めリセット
export { default as MoonIcon } from './MoonIcon';           // 明日の一歩
export { default as SunIcon } from './SunIcon';             // 朝
export { default as BellIcon } from './BellIcon';           // 通知
export { default as ExportIcon } from './ExportIcon';
export { default as TrashIcon } from './TrashIcon';
export { default as LockIcon } from './LockIcon';           // 未解放
export { default as BadgeIcon } from './BadgeIcon';         // バッジ

// テーマ用
export { default as PlantIcon } from './PlantIcon';         // 植物テーマ
export { default as CatIcon } from './CatIcon';             // ペットテーマ
export { default as MapJapanIcon } from './MapJapanIcon';   // 日本一周テーマ
```

各SVGアイコンの実装例:
```typescript
// components/icons/SproutIcon.tsx
import Svg, { Path } from 'react-native-svg';

interface IconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function SproutIcon({ width = 24, height = 24, color = '#6B9E6B' }: IconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22V12M12 12C12 8 9 5 5 5C5 9 8 12 12 12ZM12 12C12 8 15 5 19 5C19 9 16 12 12 12Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
```

シンプルな線画スタイル（strokeベース、strokeWidth: 2、角丸 linecap/linejoin）で統一。
Lucide Icons のデザイン言語を参考に、24x24 viewBox、柔らかい印象。

## ヘッダー & タブバー（components/layout/）

### AppHeader.tsx — 画面上部ヘッダー
```
props:
  - title?: string
  - showBack?: boolean（戻るボタン表示）
  - onBack?: () => void
  - rightAction?: ReactNode（右側のアクションボタン）

デザイン:
  - height: 56px
  - background: Colors.background（半透明 + backdrop-filter風にopacity: 0.95）
  - 下ボーダー: 1px solid Colors.border
  - 戻るボタン: ChevronLeftIcon (20px, Colors.text)
  - タイトル: Fonts.displayMedium, 16px, Colors.text, 中央揃え
  - SafeAreaView対応（上部ノッチ考慮）
```

### CustomTabBar.tsx — 画面下部タブバー
```
5タブ構成:
  1. ホーム    - HomeIcon
  2. チャレンジ - TargetIcon
  3. ガーデン   - SproutIcon（テーマによって PlantIcon/CatIcon/MapJapanIcon に切替可能）
  4. ログ      - ChartIcon
  5. 設定      - GearIcon

デザイン:
  - height: 60px（SafeArea下部含まず）+ SafeAreaView下部パディング
  - background: Colors.tabBarBg
  - 上ボーダー: 1px solid Colors.tabBarBorder
  - 影: boxShadow: 0 -2px 8px rgba(0,0,0,0.04)
  - 各タブ:
    - アイコン: 22px
    - ラベル: Fonts.body, 9px
    - active: Colors.tabBarActive（アイコン＋ラベル両方）
    - inactive: Colors.tabBarInactive
    - アクティブタブのアイコン下に2pxの丸いドットインジケーター（Colors.primary）
  - タブ押下時: Reanimated で軽いscaleアニメーション (1.0 → 1.08 → 1.0, 150ms)
```

まずプロジェクト初期化、依存パッケージインストール、ディレクトリ構造作成、定数定義、SVGアイコン全種作成、ヘッダー＆タブバーコンポーネントを実装してください。
```

---

## Step 1: データベーススキーマ & 型定義

```
ゆるスタのローカルデータベース（expo-sqlite）のスキーマとTypeScript型定義を作成してください。

## テーブル設計

### users
- id: TEXT PRIMARY KEY (UUID)
- nickname: TEXT NOT NULL
- age_range: TEXT ('~19' | '20s' | '30s' | '40s' | '50s+')
- concerns: TEXT (JSON array of strings)
- created_at: TEXT (ISO8601)
- onboarding_completed: INTEGER DEFAULT 0 (0/1)

### mandala
- id: TEXT PRIMARY KEY
- center_text: TEXT NOT NULL ("なりたい自分")
- created_at: TEXT
- updated_at: TEXT

### mandala_categories
- id: TEXT PRIMARY KEY
- mandala_id: TEXT FK → mandala.id
- preset_id: TEXT (カテゴリプリセットID: 'work'|'health'|'learn'|'relationship'|'hobby'|'money'|'mind'|'life')
- custom_name: TEXT NULL (カスタム名、NULL ならプリセット名を使用)
- sort_order: INTEGER
- is_active: INTEGER DEFAULT 1

### mandala_actions
- id: TEXT PRIMARY KEY
- category_id: TEXT FK → mandala_categories.id
- text: TEXT NOT NULL (小さな一歩のテキスト)
- sort_order: INTEGER
- total_completed: INTEGER DEFAULT 0
- last_completed_at: TEXT NULL

### daily_challenges
- id: TEXT PRIMARY KEY
- action_id: TEXT FK → mandala_actions.id
- date: TEXT (YYYY-MM-DD)
- status: TEXT ('pending' | 'completed' | 'skipped')
- completed_at: TEXT NULL
- note: TEXT NULL

### mental_works
- id: TEXT PRIMARY KEY
- date: TEXT (YYYY-MM-DD)
- type: TEXT ('self_reset' | 'done_log' | 'tomorrow_prep')
- content: TEXT (JSON)
- points_awarded: REAL DEFAULT 0
- created_at: TEXT

### done_logs
- id: TEXT PRIMARY KEY
- date: TEXT (YYYY-MM-DD)
- items: TEXT (JSON array of strings, 1〜3個)
- mood: INTEGER (1-5)
- created_at: TEXT

### garden_state
- id: TEXT PRIMARY KEY
- theme: TEXT ('plant' | 'pet' | 'japan_trip')
- total_points: REAL DEFAULT 0
- current_stage: INTEGER DEFAULT 0
- current_item_id: TEXT (例: 'tulip', 'shiba', 'tokyo')
- collection: TEXT (JSON array — 完了アイテムID)
- badges: TEXT (JSON array — 獲得バッジID)
- self_reset_count: INTEGER DEFAULT 0
- updated_at: TEXT

### app_settings
- key: TEXT PRIMARY KEY
- value: TEXT

## TypeScript型定義（types/index.ts）

上記テーブルに対応する型を全て定義。加えて:

### カテゴリプリセット型
```typescript
interface CategoryPreset {
  id: string;
  name: string;
  iconName: string;    // SVGアイコンコンポーネント名（例: 'BriefcaseIcon'）
  color: string;       // HEXカラー
  description: string; // 説明文
}

// constants/categories.ts
export const CATEGORY_PRESETS: CategoryPreset[] = [
  { id: 'work', name: '仕事', iconName: 'BriefcaseIcon', color: '#7CA8C4', description: 'キャリア・副業・スキル' },
  { id: 'health', name: '健康', iconName: 'RunnerIcon', color: '#6B9E6B', description: '運動・食事・睡眠' },
  { id: 'learn', name: '学び', iconName: 'BookIcon', color: '#9E8EBE', description: '読書・資格・語学' },
  { id: 'relationship', name: '人間関係', iconName: 'HeartIcon', color: '#C98B8B', description: '家族・友人・恋愛' },
  { id: 'hobby', name: '趣味', iconName: 'PaletteIcon', color: '#D4A843', description: '創作・旅行・推し活' },
  { id: 'money', name: 'お金', iconName: 'CoinIcon', color: '#7CA8C4', description: '貯金・投資・節約' },
  { id: 'mind', name: '心', iconName: 'LotusIcon', color: '#9E8EBE', description: '瞑想・内省・リラックス' },
  { id: 'life', name: '暮らし', iconName: 'HouseIcon', color: '#6B9E6B', description: '家事・整理・料理' },
];
```

### 植物データ型
```typescript
interface PlantType {
  id: string;
  name: string;
  stageCount: number;         // 成長段階数（6段階: 0〜5）
  pointsPerStage: number;     // 各段階に必要なポイント
  stageNames: string[];       // ['種', '芽', '葉', 'つぼみ', '花', '実']
  // 画像は assets/images/plants/{id}/stage_{n}.png で参照
  // 例: assets/images/plants/tulip/stage_0.png 〜 stage_5.png
}
```

### ペット・日本一周データ型も同様に定義

### バッジ型
```typescript
interface Badge {
  id: string;
  name: string;
  description: string;
  iconName: string;          // SVGアイコン名
  color: string;
  specialMessage?: string;   // 特別メッセージ（'kind_to_self'用）
}
```

db/schema.ts にテーブル作成SQL、db/queries.ts に全CRUDクエリ関数を実装。
initDatabase() で全テーブルを作成し、app/_layout.tsx の起動時に呼ぶ。
```

---

## Step 2: Zustand ストア

```
ゆるスタのZustandストアを5つ作成してください。
各ストアはexpo-sqliteのdb/queries.tsの関数を呼び出してデータ永続化。
persistミドルウェアは使わず、SQLiteが唯一のデータソース。

## 1. useUserStore (store/useUserStore.ts)
- state: { user: User | null, isOnboardingComplete: boolean }
- actions:
  - loadUser(): DBからユーザー読み込み、onboarding_completed判定
  - setProfile(nickname, ageRange, concerns): プロフィール保存
  - completeOnboarding(): onboarding_completed = 1に更新
  - getDaysSinceStart(): アプリ利用開始日からの日数を計算

## 2. useMandalaStore (store/useMandalaStore.ts)
- state: { mandala: Mandala | null, categories: MandalaCategory[], actions: MandalaAction[] }
- actions:
  - loadMandala(): DB から全データ読み込み
  - setCenterText(text: string): 中心テキスト設定/更新
  - toggleCategory(presetId: string): カテゴリの有効/無効切替
  - addAction(categoryId: string, text: string): アクション追加
  - updateAction(id: string, text: string): アクション更新
  - removeAction(id: string): アクション削除
  - getActiveCategories(): is_active=1 のカテゴリ一覧
  - getActionsByCategory(categoryId: string): カテゴリ別アクション取得
  - incrementActionCompleted(actionId: string): total_completed++, last_completed_at更新

## 3. useChallengeStore (store/useChallengeStore.ts)
- state: { todayChallenge: DailyChallenge | null, recentChallenges: DailyChallenge[] }
- actions:
  - loadToday(): 今日のチャレンジ読み込み
  - setTodayChallenge(actionId: string): 今日のチャレンジ設定
  - completeChallenge(note?: string): ステータスを'completed'に。連動:
    - useMandalaStore.incrementActionCompleted(actionId)
    - useGardenStore.addPoints(1.0, 'challenge')を呼ぶ
    - 戻り値: { newBadges: Badge[], stageUp: boolean }
  - skipChallenge(): ステータスを'skipped'に
  - getTodayStatus(): 'none' | 'pending' | 'completed' | 'skipped'
  - getRecentChallenges(days: number): 直近N日のチャレンジ履歴
  - setTomorrowChallenge(actionId: string): 翌日分を仮設定

## 4. useGardenStore (store/useGardenStore.ts)
- state: {
    theme: 'plant' | 'pet' | 'japan_trip',
    totalPoints: number,
    currentStage: number,
    currentItemId: string,
    collection: string[],     // 完了アイテムIDリスト
    badges: string[],         // 獲得バッジIDリスト
    selfResetCount: number,
  }
- actions:
  - loadGarden(): DBから読み込み
  - setTheme(theme): テーマ設定
  - addPoints(amount: number, source: 'challenge' | 'mental_work' | 'done_log'):
    - totalPoints += amount
    - checkStageUp() を呼ぶ
    - checkBadges() を呼ぶ
    - source === 'mental_work' && type === 'self_reset' なら selfResetCount++
    - 戻り値: { stageUp: boolean, newStage?: number, newBadges: Badge[] }
  - checkStageUp():
    - 現在の植物/ペット/旅のデータから、次のステージに必要なポイントに達したかチェック
    - 達していたら currentStage++ 
    - 最終ステージ完了なら collection に追加、次のアイテムに切替、currentStage = 0
  - checkBadges():
    - 5種のバッジ獲得条件をチェック（後述のStep 11参照）
    - 未獲得で条件を満たしたバッジがあれば badges に追加
  - getProgressToNextStage(): 次のステージまでの進捗率 (0.0〜1.0)
  - getCurrentPlant/Pet/Prefecture(): 現在のアイテムデータを返す

## 5. useLogStore (store/useLogStore.ts)
- state: { recentDoneLogs: DoneLog[], recentMentalWorks: MentalWork[] }
- actions:
  - loadLogs(): 直近のログ読み込み
  - addDoneLog(items: string[], mood: number):
    - DBに保存
    - useGardenStore.addPoints(0.5, 'done_log') を呼ぶ
    - 戻り値: { newBadges: Badge[] }
  - addMentalWork(type, content):
    - DBに保存
    - useGardenStore.addPoints(1.0, 'mental_work') を呼ぶ（セルフリセットも同等ポイント）
    - 戻り値: { newBadges: Badge[] }
  - getWeeklyStats(weekStartDate: string): {
      daysActive: number,
      totalPointsThisWeek: number,
      categoryBreakdown: { categoryId: string, count: number }[],
      moodTrend: { day: string, mood: number | null }[],
      strengthKeywords: { word: string, count: number }[],
      gardenHighlight: string, // テーマ成長の説明テキスト
    }
  - getMonthlyStats(year: number, month: number): {
      totalActions: number,
      daysActive: number,
      totalDays: number,
      categoryBreakdown: { categoryId: string, count: number }[],
      calendarData: { date: string, type: 'challenge' | 'work' | 'both' | 'none' }[],
    }
  - generateFeedback(stats): string — ルールベースのやさしいフィードバック生成

アプリ起動時（app/_layout.tsx）に全ストアのload系関数を呼ぶ。
```

---

## Step 3: 共通UIコンポーネント

```
ゆるスタの共通UIコンポーネントをcomponents/ui/に作成してください。
全てTypeScript、StyleSheet使用、SVGアイコン使用（絵文字は使わない）。

## 1. Button.tsx
- variant: 'primary' | 'green' | 'outline' | 'ghost'
- size: 'default' | 'small'
- fullWidth: boolean
- icon?: ReactNode（左側にSVGアイコンを配置可能）
- フォント: Fonts.display
- デフォルトサイズ: paddingVertical 12px, fontSize 14px
- smallサイズ: paddingVertical 6px, fontSize 11px
- 角丸: 12px
- 押下時: Reanimatedで opacity 0.85 (100ms)、scale不要
- variant別の色:
  - primary: bg=Colors.primary, text=white
  - green: bg=Colors.green, text=white
  - outline: bg=transparent, border=1.5px Colors.primary, text=Colors.primaryDark
  - ghost: bg=Colors.primaryLighter, text=Colors.primaryDark

## 2. Card.tsx
- variant: 'default' | 'highlight' | 'success' | 'warning'
- children: ReactNode
- style?: ViewStyle（外部からのスタイル上書き許可）
- デフォルト: bg=Colors.card, 角丸12px, padding 14px, shadow
- highlight: border=1.5px Colors.primary, bg=Colors.primaryLighter+10%
- success: border=1.5px Colors.green, bg=Colors.greenLight+10%
- warning: bg=#FEF9EF, borderLeft=3px Colors.sun

## 3. TextInput.tsx
- label?: string
- placeholder?: string
- multiline?: boolean（TextAreaモード）
- error?: string
- デザイン: border=1.5px Colors.border, 角丸8px, fontSize 12px
- focus時: borderColor=Colors.primary
- multiline時: minHeight=64px

## 4. Chip.tsx
- label: string
- active?: boolean
- icon?: ReactNode（左にSVGアイコン）
- color?: string（active時のアクセントカラー）
- onPress: () => void
- デフォルト: bg=transparent, border=1px Colors.border, fontSize 10px
- active: bg=colorLight(指定色の薄い版), border=color, fontWeight 500

## 5. ProgressBar.tsx
- progress: number (0〜1)
- color?: string (default: Colors.green)
- height?: number (default: 6)
- trackColor?: string (default: Colors.primaryLighter)

## 6. MoodSelector.tsx
- value: number | null (1-5)
- onChange: (mood: number) => void
- 5段階のカスタムSVGアイコン（丸い顔アイコンを自作、絵文字ではない）:
  1: つらい（眉が下がった顔、rose色）
  2: ふつう（無表情、textLight色）
  3: まあまあ（軽い笑顔、sun色）
  4: いい感じ（笑顔、green色）
  5: 最高！（目がハートの笑顔、primary色）
- ラベルテキスト各SVGアイコンの下に表示（Fonts.bodyLight, 8px）
- 選択時: Reanimated withSpring でscale 1.0→1.2, アイコン色が濃くなる

## 7. GentleMessage.tsx
- message: string
- icon?: ReactNode (デフォルト: SproutIcon)
- bg: #FEF9EF, 角丸10px, padding 12px
- テキスト: Fonts.body, 11px, Colors.primaryDark, textAlign center, lineHeight 20px

## 8. SectionHeader.tsx
- title: string
- icon?: ReactNode
- action?: { label: string, onPress: () => void }（右端のアクションリンク）
- 下ボーダー: 2px solid Colors.primaryLight

## 9. Annotation.tsx
- message: string
- bg: #FEF9EF, borderLeft=3px Colors.sun, 角丸=0 8px 8px 0

## 10. Badge.tsx（バッジ表示用）
- badge: Badge型
- earned: boolean
- size: 'small' | 'large'
- small: 40x40丸, アイコン20px
- large: 80x80丸, アイコン40px + 名前 + 説明
- earned=false: グレースケール + opacity 0.3

全コンポーネントで一貫した柔らかいトーン。角丸は大きめ(8-14px)。
```

---

## Step 4: オンボーディング画面（7画面）

```
ゆるスタのオンボーディングフロー7画面を実装してください。
app/onboarding/ 以下。絵文字は使わず、全てSVGアイコンを使用。

## オンボーディング用レイアウト（app/onboarding/_layout.tsx）
- ヘッダー: AppHeaderコンポーネント使用
  - welcome以外は showBack=true
  - タイトル: 各ステップに応じて変更（welcome: なし, profile: 「プロフィール」, etc.）
- フッター: タブバーなし（オンボーディング中はタブ非表示）
- 背景: Colors.background
- 画面遷移: router.push()

## 各画面の詳細

### 1. welcome.tsx
- 中央にSproutIconの大きいバージョン (60px, Colors.green) を
  100x100の円形コンテナ（LinearGradient: greenLight→primaryLight）の中に配置
- タイトル: 「ようこそ、ゆるスタへ」（Fonts.display, 18px, Colors.primaryDark）
- 本文（Fonts.body, 12px, Colors.textLight, textAlign center, lineHeight 22px）:
  「やりたいことはあるのに、続かない。
   そんな自分を責めてしまう。
   
   ゆるスタは、
   「がんばりすぎない自己実現」の
   アプリです。

   完璧じゃなくていい。
   ゼロじゃなければ、それでいい。」
- プライバシーメッセージ（LockIcon 12px + テキスト, Colors.primary, 10px）:
  「あなたの記録は端末内に保存されます。外部に共有されることはありません」
- CTA: Button variant='primary' fullWidth 「自分だけの地図を描いてみる」
- スキップ: テキストリンク（Fonts.body, 11px, Colors.textLight）「スキップ →」

### 2. profile.tsx
- タイトル: 「あなたのことを少しだけ」（Fonts.display, 15px）
- サブ: 「あとから変更できます」（Fonts.bodyLight, 11px, Colors.textLight）
- TextInput: ニックネーム
- Chip群: 年齢帯（5個, 排他選択）
- Chip群: 困りごと（5個, 複数選択可）
  - 「三日坊主で自己嫌悪」「やりたいことが続かない」
  - 「完璧主義でしんどい」「自分を責めすぎる」「何から始めればいいかわからない」
- CTA: 「次へ — 地図を描こう」

### 3. mandala-center.tsx
- ステップインジケーター: 「STEP 1/3」（Fonts.body, 10px, Colors.primary）
- タイトル: 「あなたの「なりたい自分」は？」
- StarIcon (40px, Colors.primary) を中央に
- TextInput multiline=true, placeholder「例：もう少し自分を好きになる」
  - フォント: Fonts.displayMedium, 16px, textAlign center
- Annotation: 「大きな目標じゃなくていい。「なんとなくこうなれたら」くらいで十分です。」

### 4. mandala-categories.tsx
- ステップインジケーター: 「STEP 2/3」
- タイトル: 「動かしたい領域を選ぼう」
- サブ: 「3つから始めるのがおすすめ。あとから追加・変更できます。」（太字: 「3つから」）
- 8カテゴリをFlatListで縦に表示:
  - 各カード: 左にSVGアイコン（24px, カテゴリ色）、カテゴリ名（12px Bold）、説明文（9px, textLight）
  - 右端: 選択状態ならCheckCircleIcon (20px, カテゴリ色)
  - 選択時: カードにborder=1.5px カテゴリ色, bg=カテゴリ色の薄い版（opacity 0.08）
  - 未選択: border=1px Colors.border
- 選択数カウンター: 「{N}個選択中」
- CTA: 「次へ — 小さな一歩を設定」（1つ以上選択で有効化）

### 5. mandala-actions.tsx
- ステップインジケーター: 「STEP 3/3」
- 選択した各カテゴリごとにセクション:
  - ヘッダー: カテゴリアイコン（18px）+ カテゴリ名（Fonts.display, 14px, カテゴリ色）
  - 1〜3個のTextInput:
    - 番号付き丸アイコン（SVG: 数字入り円, カテゴリ色）+ TextInput
    - 3つ目は薄く表示（opacity 0.5, placeholder「追加（任意）」）
  - 各セクション間に16pxスペース
- Annotation:
  「5分でできるくらいがちょうどいい。1つだけでもOKです。」
  「ヒント: 「英語を30分勉強」→ ゆるスタ流 →「英語アプリを1分だけ開く」」
- CTA: 「マンダラ完成！」（1つ以上のアクション入力で有効化）

### 6. mandala-complete.tsx
- タイトル: 「あなたのゆるマンダラ」（Fonts.display, 14px, Colors.primary）
- MandalaGridコンポーネント表示（後述のStep中で実装）:
  - 3x3グリッド
  - 中心: StarIcon + 「なりたい自分」テキスト（primary色背景, 白テキスト, 角丸12px）
  - 選択カテゴリ: カテゴリアイコン + カテゴリ名 + 「{N}つ」（カテゴリ色薄背景, カテゴリ色ボーダー）
  - 未選択: 薄いグレー背景, 点線ボーダー, アイコンは薄く
- サマリーメッセージ（Card variant='highlight', textAlign center）:
  「{N}つの領域 × {M}つの小さな一歩
   ここからスタート！
   空いているマスは、いつでも追加できます。焦らなくて大丈夫。」
- CTA: 「次へ — やる気スイッチを選ぶ」

### 7. theme-select.tsx
- タイトル: 「あなたの「やる気スイッチ」は？」
- サブ: 「ゆるチャレンジを達成するたびに選んだテーマが少しずつ進みます。
         やらなかった日にペナルティはありません。」
- 3テーマカード（縦並び、各120px高さ）:

  #### 植物を育てる
  - 背景: LinearGradient(greenLight→#E8F5E0)
  - 左にPlantIcon (32px, Colors.green)
  - タイトル「植物を育てる」(Fonts.display, 14px, Colors.greenDark)
  - 説明「あなたの一歩が、種を芽吹かせ、花を咲かせる。」(10px)
  - 成長段階プレビュー: 6段階のアイコンを小さく横並び
    （SVGの植物シルエットアイコン: 種→芽→葉→つぼみ→花→実）

  #### ペットのお世話
  - 背景: LinearGradient(#FFF5EC→#FEE8D0)
  - CatIcon (32px, Colors.primaryDark)
  - 「ペットのお世話」
  - 「柴犬・猫・うさぎから選んで育てる。」

  #### 日本一周の旅
  - 背景: LinearGradient(skyLight→#D8E8F5)
  - MapJapanIcon (32px, Colors.sky)
  - 「日本一周の旅」
  - 「一歩ずつ日本を巡る。47都道府県制覇！」

- 選択カードにチェックマーク(CheckCircleIcon) + ボーダー
- CTA: 「このテーマではじめる！」(green)
- フッタ: 「あとから設定で変更できます」（9px, Colors.textLight）
- 完了時: useUserStore.completeOnboarding() → (tabs)にリダイレクト
```

---

## Step 5: ホーム画面

```
ゆるスタのホーム画面（app/(tabs)/index.tsx）を実装してください。
全てSVGアイコン使用、絵文字不使用。

## ヘッダー
AppHeaderコンポーネントは不使用（ホームはヘッダーなしで広く使う）。
代わりに画面上部にインライン挨拶セクション。

## 状態判定ロジック
```typescript
const todayStatus = useChallengeStore.getTodayStatus(); // 'none' | 'pending' | 'completed' | 'skipped'
const hour = new Date().getHours();
const timeOfDay = hour < 11 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
```

## 画面構成

### 挨拶セクション（全状態共通、上部）
- 時間帯に応じた挨拶:
  - morning: 「おはよう、{nickname}さん」+ SunIcon (16px, Colors.sun)
  - afternoon: 「こんにちは、{nickname}さん」+ SunIcon
  - evening: 「おつかれさま」+ MoonIcon (16px, Colors.lavender)
- 日付＆日数: 「{月日}（{曜}）— ゆるスタ{N}日目」（Fonts.bodyLight, 11px, Colors.textLight）

### マンダラ + ガーデン統合カード
- 左側（幅90px）: MiniMandalaコンポーネント
  - 3x3の小さなグリッド（各セル24x24px, 角丸5px）
  - 中心: StarIcon (8px) + primaryBg
  - アクティブカテゴリ: カテゴリ色薄背景 + カテゴリアイコン (10px)
  - 非アクティブ: Colors.border+20% opacity
- 右側（flex:1, borderLeft 1px Colors.border, paddingLeft 12px）:
  テーマに応じた成長プレビュー:
  - 植物: 現在の植物画像（40x40, Image）+ 植物名 + 「{次段階名}まであと{N}pt」+ ProgressBar
  - ペット: ペット画像 + ペット名 + レベル
  - 日本: MapJapanIcon + 現在地 + 「{N}/47都道府県」

### 状態別メインコンテンツ

#### 状態A: チャレンジ未設定（todayStatus === 'none'）
- Card variant='highlight':
  - TargetIcon (36px, white) を丸い primary色背景に
  - 「今日のゆるチャレンジ」(Fonts.display, 14px)
  - 「マンダラから1つ選んでみよう」(10px, textLight)
  - Button「チャレンジを設定する →」→ challenge画面

#### 状態B: チャレンジ達成後（todayStatus === 'completed'）
- Card variant='success':
  - CheckCircleIcon (28px, Colors.green)
  - 「今日のゆるチャレンジ達成！」
  - カテゴリアイコン + アクションテキスト
  - 「マンダラの「{カテゴリ名}」が少し色づきました」

#### 状態C: 夜＆チャレンジ未達成（timeOfDay === 'evening' && todayStatus === 'none'）
- Card（通常）:
  - 「今日はチャレンジをしなかった日。」
  - 「それでも大丈夫。明日はまた新しい一日。」
  - Button「自分責めリセットをやってみる」→ work/self-reset
    - アイコン: ShieldHeartIcon (14px)
  - テキストリンク: 「明日の一歩を先に決めておく →」→ work/tomorrow

### 統計行（3カラム横並び Card）
- 今月の一歩: {N}回（Fonts.display, 20px, Colors.greenDark）
- 累計ポイント: {N}pt（Colors.primaryDark）
- テーマ進捗: 植物{N}本 / ペットLv{N} / {N}県

### クイックアクション（2ボタン横並び）
- Button variant='ghost' icon=FlowerIcon「できたことログ」→ work/done-log
- Button variant='ghost' icon=ChartIcon「振り返り」→ log

### GentleMessage
- 朝: 「今日も「やらなきゃ」じゃなくて「できたらいいな」くらいで。」icon=SproutIcon
- 夜(達成後): 「今日の一歩を、ちゃんとここに残せました。」icon=FlowerIcon
- 夜(未達成): 「休む日も、自己実現の一部です。」icon=MoonIcon
```

---

## Step 6: ゆるチャレンジ画面

```
ゆるスタのチャレンジ画面（app/(tabs)/challenge.tsx）を実装。SVGアイコン使用。

## ヘッダー
AppHeader title=「ゆるチャレンジ」（タブ内ページなので showBack=false）

## 画面の状態遷移
getTodayStatus() に応じて3つのビュー切替:

### ビュー1: チャレンジ未選択（'none'）— 選択画面
- タイトル行: TargetIcon (22px, Colors.primary) + 「今日のゆるチャレンジ」
- サブ: 「1つだけ選ぼう。余裕があれば追加もOK。」

- SectionList:
  - セクション = マンダラのアクティブカテゴリ
  - セクションヘッダー: カテゴリアイコン (16px) + カテゴリ名（カテゴリ色）
  - 各アイテム = そのカテゴリのアクション:
    - Card: borderLeft=3px カテゴリ色
    - アクションテキスト（Fonts.body, 12px, font-weight 500）
    - 「前回：{日付}」（Fonts.bodyLight, 9px, Colors.textLight）
    - 右に Button variant='outline' size='small' 「選ぶ」

- Annotation:
  「「今日はどれも無理…」な日は、チャレンジを設定しなくてもOK。そんな日もあります。」

- 「選ぶ」タップ → setTodayChallenge(actionId) → ビュー2に切替

### ビュー2: チャレンジ実行中（'pending'）
- カテゴリ名（Fonts.body, 11px, カテゴリ色）
- アクションテキスト（Fonts.display, 16px, Colors.primaryDark, textAlign center）
- 中央: 120x120の円形（border 4px Colors.primaryLight）
  - 内部にTargetIcon (40px, Colors.primary)
  - 下部テキスト: 「今日の一歩」(10px, textLight)
- Button variant='green' fullWidth size='large'
  - CheckCircleIcon (18px, white) + 「できた！」
- テキストリンク（12px, textLight）:
  ShieldHeartIcon (12px) + 「今日はできなかった… → 自分責めリセットへ」
  → work/self-reset に遷移
- GentleMessage: 「5分でいい。1分でもいい。「触った」だけで、立派な一歩です。」

### ビュー3: チャレンジ達成済み（'completed'）
- 達成演出（AchievementModalとは別のインライン版）:
  - CheckCircleIcon (48px, Colors.green) + Reanimated FadeInDown
  - 「やったね！」(Fonts.display, 20px, Colors.greenDark)
  - アクション内容
  - 「+1 pt」がFadeInUpで出現
  - テーマ成長チェック結果に応じた表示（stageUp時は追加メッセージ）
- ボタン群:
  - 「ホームへ」(primary)
  - 「できたこと記録」(outline, FlowerIcon)
```

---

## Step 7: メンタルワーク画面（3画面）

```
ゆるスタのメンタルワーク3画面を実装。SVGアイコン使用、絵文字不使用。

## 共通レイアウト（app/work/_layout.tsx）
- AppHeader showBack=true, タイトルは各画面で設定
- フッター: タブバー表示（メインタブからの遷移なので）

## 1. app/work/self-reset.tsx — 自分責めリセット

### ヘッダー
title=「自分責めリセット」icon=ShieldHeartIcon

### 画面構成
- サブタイトル: 「今日できなかった自分を、少しだけゆるめよう」(Fonts.body, 11px, textLight)

- Card (Q1):
  - 「今、自分にどんな言葉をかけてる？」(ct)
  - TextInput multiline, placeholder「例：「また今日もできなかった…」」

- ネガティブバブル（入力後に表示、FadeIn）:
  - bg=Colors.roseLight, border=1px Colors.rose, 角丸12px
  - ラベル: ShieldHeartIcon(10px) +「自分への厳しい声」（Fonts.bodyLight, 9px, Colors.rose）
  - 入力テキスト（Fonts.body, 12px, Colors.rose）

- 矢印: ChevronDownIcon x3 を縦に並べる（Colors.primaryLight, FadeIn stagger）

- Card (Q2):
  - 「親友が同じことを言っていたら？」
  - サブ「その友達にどう声をかけますか？」
  - TextInput multiline

- ポジティブバブル（入力後に表示、FadeIn）:
  - bg=Colors.greenLight, border=1px Colors.green
  - ラベル: FlowerIcon(10px) +「やさしく言い換えると」（Colors.green）
  - 入力テキスト（Colors.greenDark）

- メッセージCard (bg=Colors.primaryLighter):
  - 「その言葉、自分にもかけてあげて。
     できなかった日にこのワークをやれたこと自体が、すごいことです。」
  - textAlign center, Fonts.body 12px

- CTA: Button「明日の小さな一歩を決める →」(primary, MoonIcon)
  → work/tomorrow に遷移

### データ保存
- useLogStore.addMentalWork('self_reset', { negative: q1Text, positive: q2Text })
- ★ポイント: 1.0pt（メンタルワークにもチャレンジと同等ポイント）
- バッジ: selfResetCount チェック → 'kind_to_self' (3回)

## 2. app/work/done-log.tsx — できたことミニログ

### ヘッダー
title=「できたこと」icon=FlowerIcon

### 画面構成
- タイトル行: FlowerIcon (22px, Colors.green) + 「今日のできたこと」
- サブ: 「1つでもOK。書けない日があっても大丈夫。」

- Card:
  - 3行の入力フィールド:
    - 各行: 番号アイコン（SVG: 緑色の丸に白数字, 18x18）+ TextInput
    - 1,2行: placeholder「例：朝ちゃんと起きた」
    - 3行: opacity 0.5, placeholder「もう1つ（任意）」
  - 下部テキスト: 「1つでもOK。書けない日があっても大丈夫。」(9px, textLight)

- MoodSelector コンポーネント（label付き Card）:
  - Card title=「今日の気分は？」
  - MoodSelector

- CTA: Button variant='green' fullWidth「記録する」(FlowerIcon)
- ★ポイント: 0.5pt

## 3. app/work/tomorrow.tsx — 明日の一歩先取り

### ヘッダー
title=「明日の一歩」icon=MoonIcon

### 画面構成
- タイトル行: MoonIcon (22px, Colors.lavender) + 「明日の一歩を先取り」
- サブ: 「決めておくと、明日の朝がラクになります」

- Card:
  - 「明日はどの領域を動かす？」
  - アクティブカテゴリのChip群（各Chipにカテゴリアイコン＋名前、カテゴリ色）
  - Chip選択で下部にアクション一覧を表示

- 選択カテゴリのアクション一覧（Card borderLeft=3px カテゴリ色）:
  - アクションテキスト
  - 「最後にやったの：{日付} — {N}日ぶり」（Fonts.bodyLight, 9px）
  - タップで選択（CheckCircleIcon表示）

- Annotation:
  「「明日はできないかも」と思ったら、もっと小さくしてもOK。
   「靴を履いて外に出る」だけでも立派な一歩。」

- CTA: 「これにする！」(primary)
- テキストリンク: 「明日決める → スキップ」
- setTomorrowChallenge(actionId) を呼ぶ
```

---

## Step 8: ガーデン画面 & 成長アニメーション

```
ゆるスタのガーデン画面（app/(tabs)/garden.tsx）を実装してください。

★★★ 重要: 植物/ペットの成長表現 ★★★

成長の表現には「段階ごとの静止画像アセット」+「React Native Reanimated アニメーション」を使います。
絵文字は一切使わず、以下のアプローチで実装:

## 画像アセットの構成

### assets/images/plants/ — 植物成長画像
各植物について6段階の画像を用意:
```
plants/
├── tulip/
│   ├── stage_0.png   # 種（土の中に小さな種）
│   ├── stage_1.png   # 芽（土から小さな芽が出る）
│   ├── stage_2.png   # 葉（茎と葉が伸びる）
│   ├── stage_3.png   # つぼみ（つぼみがつく）
│   ├── stage_4.png   # 花（花が咲く）
│   └── stage_5.png   # 実（実がなる）
├── sunflower/
│   ├── stage_0.png 〜 stage_5.png
└── sakura/
    ├── stage_0.png 〜 stage_5.png
```

★MVP段階ではまだ画像アセットがないため、プレースホルダーとして
react-native-svg で各段階の植物シルエットを描画するSVGコンポーネントを作成:

```typescript
// components/garden/PlantVisual.tsx
// stage (0-5) に応じて異なるSVGパスを描画
// 各段階で少しずつ複雑になるシルエット
//
// stage 0: 土と小さな種（楕円）
// stage 1: 土から小さな芽（曲線の茎1本）
// stage 2: 茎が伸び、2枚の葉（左右対称のパス）
// stage 3: 茎が高くなり、先端につぼみ（楕円）
// stage 4: つぼみが開いて花びら（5枚の楕円を放射状に）
// stage 5: 花の下に実（丸い形）が2-3個

// カラー: Colors.green系のグラデーション
// サイズ: viewBox="0 0 200 200"
// 鉢: 下部に台形の鉢（Colors.primaryDark）
```

### 成長アニメーション（components/garden/GrowthAnimation.tsx）

stage変更時のアニメーション（React Native Reanimated 3）:
```typescript
// ステージが変わった瞬間:
// 1. 現在の画像を withTiming で opacity 0 に (300ms)
// 2. 新しいステージの画像を withTiming で opacity 1 に (500ms)
// 3. 同時に withSpring で scale 0.9 → 1.05 → 1.0 (バウンド)
// 4. 光エフェクト: 半透明の円をFadeIn→FadeOut (Colors.sunLight, 600ms)

// 通常時（チャレンジ達成時、stageUpなし）:
// 1. 植物画像を withSpring で scale 1.0 → 1.05 → 1.0 (軽いバウンド, 200ms)
// 2. +1ptテキストが下からFadeInUp (300ms)
```

## ヘッダー
AppHeader title=テーマに応じた名前（「マイガーデン」/「マイペット」/「日本一周」）

## セグメントタブ（画面上部、ヘッダー直下）
3タブ: 「成長」「コレクション」「バッジ」
カスタム実装（Segmented Control風）:
- 角丸20px, bg=Colors.primaryLighter
- アクティブタブ: bg=white, shadow, 角丸18px
- テキスト: Fonts.displayMedium, 11px

## Tab1: 成長画面

### 植物テーマ
- 中央ビジュアル:
  - 160x160の円形コンテナ（bg=LinearGradient(greenLight→#E8F5E0)）
  - PlantVisualコンポーネント（120x120、stage に応じたSVG）
  - GrowthAnimationラッパーで包む

- 成長段階インジケーター:
  - 6つの丸を横並び（width: 28px each）
  - 到達済み: bg=Colors.green, 内部にステージのミニSVGアイコン
  - 現在: bg=Colors.primary, border=2px Colors.primaryDark, shadow glow
  - 未到達: bg=Colors.primaryLighter, opacity 0.4
  - 各丸の間を線で繋ぐ（到達済み: green, 未到達: border色）
  - 下にステージ名テキスト（Fonts.bodyLight, 8px）

- ポイント情報Card:
  - 左: 「次の成長まで あと{N}pt」(Fonts.display, 18px, Colors.greenDark)
  - 右: 「累計 {N}pt」(Colors.primaryDark)
  - ProgressBar（green）

- 今日のポイント内訳Card:
  - 各行: アイコン(14px) + ラベル + ポイント値（右寄せ）
  - TargetIcon + 「ゆるチャレンジ達成」+ 「+1pt」（greenDark）
  - FlowerIcon + 「できたこと記録」+ 「+0.5pt」（greenDark）
  - ShieldHeartIcon + 「自分責めリセット」+ 「+1pt」 or 「—」（textLight）

- Annotation: 「植物は枯れません。お休みしても、次にやった時にまた育ちます。」

### ペットテーマ（構造は植物と同様、ビジュアルをペット用に差し替え）
- 160x160の暖色系グラデーション背景 + ペットSVG
- ペットからのメッセージ（5パターン以上のランダム表示, Card bg=#FEF9EF）
- 成長レベル表示（baby→child→adult→king の4段階）
- アクセサリーコレクション（小さいSVGアイコングリッド）

### 日本一周テーマ
- MapJapanIcon (大きめ、中央) + 現在地マーカー
- ルート表示: 丸アイコン（SVGの都道府県シルエット）を横並び
  - visited: greenLight bg, green border
  - current: primary bg, primaryDark border, shadow glow
  - future: border dashed, textLight
- ProgressBar: {N}/47
- 現在地カード: 都道府県名 + ミニイラストSVG + 豆知識テキスト

## Tab2: コレクション
- 植物: 3列グリッド、各セルに育て上げた植物のSVG + 名前 + 完了日
- ペット: アクセサリーグリッド
- 日本: 訪問済み都道府県リスト

## Tab3: バッジ一覧
- Badgeコンポーネント（size='large'）を縦に並べる
- 5種のバッジ:
  - 「最初の10歩」(SproutIcon, green) — 累計10pt
  - 「自分にやさしくできた」(ShieldHeartIcon, lavender) — 自分責めリセット3回
  - 「バランスの取れた一歩」(StarIcon, sun) — 3カテゴリ全て達成
  - 「最初の開花」(FlowerIcon, rose) — 1サイクル完了
  - 「今週のヒーロー」(BadgeIcon, primary) — 週5日以上アクション
- 獲得済み: フルカラー + 獲得日
- 未獲得: グレー + 条件テキスト + LockIcon overlay

## 成長ロジック定義（constants/plants.ts）
```typescript
export const PLANTS: PlantType[] = [
  { id: 'tulip', name: 'チューリップ', stageCount: 6, pointsPerStage: 5,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', '実'] },
  { id: 'sunflower', name: 'ひまわり', stageCount: 6, pointsPerStage: 5,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', '実'] },
  { id: 'sakura', name: '桜', stageCount: 6, pointsPerStage: 6,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', 'さくらんぼ'] },
  { id: 'rose', name: 'バラ', stageCount: 6, pointsPerStage: 7,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', '実'] },
  { id: 'hibiscus', name: 'ハイビスカス', stageCount: 6, pointsPerStage: 7,
    stageNames: ['種', '芽', '葉', 'つぼみ', '花', '実'] },
  { id: 'clover', name: '四つ葉のクローバー', stageCount: 6, pointsPerStage: 8,
    stageNames: ['種', '芽', '双葉', '三つ葉', '四つ葉', '幸運の花'] },
];

// 成長判定ロジック
// currentStagePoints = totalPoints - (pointsPerStage × completedStages × plantsCompleted)
// stageUp: currentStagePoints >= currentPlant.pointsPerStage
// サイクル完了: currentStage >= stageCount - 1 → collection追加、次の植物へ
```

## ペットデータ（constants/pets.ts）
```typescript
export const PETS = [
  { id: 'shiba', name: '柴犬', stageCount: 4, pointsPerStage: 8,
    stageNames: ['赤ちゃん', '子犬', 'おとな', '王様'],
    messages: [
      '今日もがんばったワン！明日もゆるくいこうワン',
      'ちょっと休んでも大丈夫だワン',
      '一緒にゆるくがんばるワン',
      'お散歩日和だワン',
      'ごはん食べた？ちゃんと休んでね',
    ]},
  { id: 'cat', name: '猫', stageCount: 4, pointsPerStage: 8, ... },
  { id: 'rabbit', name: 'うさぎ', stageCount: 4, pointsPerStage: 8, ... },
];
```

## 都道府県データ（constants/japan.ts） — 47都道府県分
```typescript
export const PREFECTURES: Prefecture[] = [
  { id: 1, name: '東京', fact: 'スカイツリーの高さは634m', pointsToReach: 0 },
  { id: 2, name: '千葉', fact: '落花生の生産量日本一', pointsToReach: 3 },
  { id: 3, name: '埼玉', fact: '草加せんべいが有名', pointsToReach: 6 },
  { id: 4, name: '神奈川', fact: '鎌倉の大仏は高さ11.3m', pointsToReach: 9 },
  // ... 47都道府県分を定義
  // pointsToReach は累積ポイント。最終県は約140ポイントで到達。
];
```
```

---

## Step 9: ログ & 週次振り返り画面

```
ゆるスタのログ画面と週次振り返り画面を実装してください。SVGアイコン使用。

## 1. app/(tabs)/log.tsx — カレンダーログ

### ヘッダー
AppHeader title=「ログ」

### 月切替
- ChevronLeftIcon + 「{年}年{月}月」(Fonts.display, 14px) + ChevronRightIcon
- 月変更時にuseLogStore.getMonthlyStats() を再取得

### カレンダーグリッド
- 7列（月〜日）ヘッダー: Fonts.bodyLight, 8px
- 各日セル（aspect-ratio 1, 角丸6px）:
  - チャレンジ達成日: bg=Colors.greenLight, text=Colors.greenDark, fontWeight 700
  - ワークのみ実施日: bg=Colors.lavenderLight, text=#6B5E8E
  - 両方: bg=Colors.greenLight, 左上に小さなlavenderドット(4px)
  - 未アクション: bg=transparent
  - 今日: bg=Colors.primary, text=white, fontWeight 700
  - 未来: text=Colors.textLight, opacity 0.3
- 凡例: 3つの色付きミニ丸 + ラベル（9px, textLight）

### 統計カード（Card, textAlign center）
- 「今月の小さな一歩」(10px, textLight)
- 大きな数字(Fonts.display, 28px, Colors.greenDark)
- 「{N}日中{M}日アクション」(10px, Colors.green)
- 注記: 「※「連続」ではなく「累計」を大事にしています」(9px, textLight)

### 領域別の動きカード
- 各カテゴリ行:
  - カテゴリアイコンSVG (14px) + カテゴリ名(10px) + ProgressBar(カテゴリ色) + 回数(9px)

### フィードバックCard (bg=Colors.primaryLighter)
- SproutIcon (14px) + フィードバックテキスト
- useLogStore.generateFeedback() からルールベースで生成:
  - 最もアクティブなカテゴリを褒める
  - 最も少ないカテゴリは「休んでてもOK」
  - 全体的に肯定トーン

## 2. app/review/weekly.tsx — 週次振り返り

### 表示タイミング
- 日曜21時以降にホーム画面にバナー表示:
  Card + 「今週のふりかえりを見る」ボタン → Modal.present
- ログ画面からも常時アクセス可能（SectionHeader右にリンク）

### Modal / フルスクリーン
- ScrollView、背景 Colors.background
- 閉じるボタン: 右上 CloseIcon

### 画面構成

#### テーマ成長ハイライト（最上部、Card variant='success'）
- テーマに応じた成長アイコンSVG + メッセージ:
  - stageUp あり: 「チューリップがつぼみに！」+ 成長前後のSVG
  - stageUp なし: 「今週はゆっくりな1週間。植物もお休み中。」
- 背景: テーマカラーの薄いグラデーション

#### 統計3カラム（Card 3つ横並び）
- 一歩を踏めた日: 数字(Fonts.display, 20px, greenDark) + 「/7」+ 先週比
- 獲得ポイント: 数字 + 「pt」
- ワーク実施: 数字 + 「回」

#### 領域別の動き
- 各カテゴリのプログレスバー（ログ画面と同様）

#### 気分の推移
- 7日分のMoodアイコンSVG（MoodSelectorと同じ顔アイコン）を横並び
- 各日の下に曜日ラベル
- 記録なしの日: ダッシュ表示

#### できたことキーワード（Card）
- 今週のdone_logsから単語頻度カウント（簡易: スペースor句読点で分割→上位5語）
- タグクラウド: 頻度に応じてサイズ変更（large/medium/small）
- 色: green, primary, lavender, sun, sky を順に割り当て

#### やさしいフィードバック（Card bg=Colors.primaryLighter, textAlign center）
- ルールベース:
  - 5日以上: 「今週は{N}日も動けました。すごい。」
  - 3-4日: 「今週は{N}日動けました。十分です。」
  - 1-2日: 「今週は{N}日。ゼロじゃないことが大事です。」
  - 0日: 「今週はお休み週間でした。休むことも、自己実現の一部です。」
- 共通末尾: 「できなかった{7-N}日は「お休みの日」。」
- SproutIcon + Fonts.body, 12px, Colors.primaryDark
```

---

## Step 10: 設定画面 & 通知

```
ゆるスタの設定画面と通知を実装してください。SVGアイコン使用。

## app/(tabs)/settings.tsx

### ヘッダー
AppHeader title=「設定」

### セクション構成（SectionListで実装）

#### 通知セクション（SectionHeader icon=BellIcon title=「通知」）
- 朝のチャレンジ設定:
  - 左: SunIcon(16px) + 「朝のチャレンジ設定」(11px) + 時刻表示(9px, textLight)
  - 右: Switch（カスタム: primary色, 36x20px, 角丸10px）
  - タップで時刻ピッカー表示
  - 通知文: 「もし余裕があったら、今日のゆるチャレンジを1つだけ決めませんか？」

- 夜のできたこと記録:
  - 左: MoonIcon(16px) + 「夜のできたこと記録」+ 時刻
  - Switch
  - 通知文: 「できる範囲で、今日のできたことを記録してみませんか？」

#### マンダラセクション（SectionHeader icon=StarIcon title=「マンダラ」）
- 「ゆるマンダラを編集」+ ChevronRightIcon → マンダラ編集画面
- 「なりたい自分」を変更」+ ChevronRightIcon → テキスト入力モーダル

#### テーマセクション（SectionHeader icon=SproutIcon title=「テーマ」）
- 「やる気スイッチを変更」+ ChevronRightIcon → theme-select

#### アカウントセクション（SectionHeader icon=GearIcon title=「アカウント」）
- 「プロフィール編集」+ ChevronRightIcon
- 「データエクスポート」+ ExportIcon → JSON Share
- 「プレミアムプラン管理」+ LockIcon → 「近日公開」テキスト表示

#### その他セクション
- 「プライバシーポリシー」+ ChevronRightIcon
- 「利用規約」+ ChevronRightIcon
- 「アカウント削除」（text=Colors.rose）+ TrashIcon → Alert確認

### フッター
- ディスクレーマー（Fonts.bodyLight, 9px, textLight, textAlign center）:
  「本アプリは医療行為・診断を行うものではありません。
   体調に不安がある場合は専門家にご相談ください。」
- バージョン: 「ゆるスタ v1.0.0」(8px, textLight)

## 通知システム（utils/notifications.ts）

### 関数
- requestPermissions(): 通知許可リクエスト
- scheduleMorningNotification(hour, minute): 朝通知スケジュール
- scheduleEveningNotification(hour, minute): 夜通知スケジュール
- cancelNotification(type): 通知キャンセル
- getScheduledNotifications(): 現在のスケジュール確認

### 夜通知の特殊ロジック
- 夜通知のタイミングでチャレンジ未達成の場合:
  - 通常文の代わりに:
    「今日はゆるチャレンジをしなかった日。それでも大丈夫。
     もし余裕があったら、自分責めリセットをやってみませんか？」
  - useChallengeStore.getTodayStatus() で判定

### 通知トーンルール
- 1日最大2通まで
- 文言は命令形禁止: 「もし余裕があったら」「できる範囲で」を必ず含める
```

---

## Step 11: 達成演出 & バッジシステム

```
ゆるスタの達成演出モーダルとバッジシステムを実装。

## AchievementModal（components/garden/AchievementModal.tsx）

React Native Reanimated 3 でフルスクリーンモーダル。
props: { type, data, onClose }

### type: 'challenge_complete' — チャレンジ達成
- 白背景フルスクリーン
- CheckCircleIcon (48px, Colors.green) — FadeInDown (300ms)
- 「やったね！」(Fonts.display, 20px, Colors.greenDark) — FadeIn delay 200ms
- アクション内容テキスト — FadeIn delay 300ms
- 「+1 pt」テキスト — FadeInUp delay 400ms
- 800ms後に自動で閉じるか、タップで閉じ

### type: 'stage_up' — テーマ成長
- テーマカラー薄背景
- 成長前SVG → 矢印 → 成長後SVG（並べて表示）
- 「{植物名}が{ステージ名}になった！」(Fonts.display, 14px, greenDark)
- 「あと{N}ptで{次のステージ名}」(11px, textLight)
- 光エフェクト: 半透明円(Colors.sunLight)がFadeIn→FadeOut (600ms)
  - 中心からwithTiming で scale 0→2, opacity 0.4→0 (600ms)

### type: 'badge' — バッジ獲得
- Badge コンポーネント size='large' を中央に
- 外側にglow: shadow 0 0 20px バッジ色 opacity 0.3
- 「新しいバッジを獲得！」(14px)
- バッジ名（Fonts.display, 18px, Colors.primaryDark）
- バッジ説明テキスト
- specialMessageがある場合（kind_to_self）:
  「できなかった日にこそ自分を労わる——それが本当の強さです。」
  (Fonts.body, 12px, Colors.primaryDark, fontStyle italic)
- 閉じるボタン: 「ありがとう」(Button primary)

### 表示優先順位
1. バッジ獲得（最もレア）→ 表示後に次へ
2. テーマ成長 → 表示後に次へ
3. チャレンジ達成

複数同時: キュー管理して順番に表示（各2秒 or タップで次へ）

## バッジ定義（constants/badges.ts）

```typescript
export const BADGES: Badge[] = [
  {
    id: 'first_10',
    name: '最初の10歩',
    description: '累計10ポイント達成',
    iconName: 'SproutIcon',
    color: Colors.green,
  },
  {
    id: 'kind_to_self',
    name: '自分にやさしくできた',
    description: '自分責めリセットを3回実施',
    iconName: 'ShieldHeartIcon',
    color: Colors.lavender,
    specialMessage: 'できなかった日にこそ自分を労わる——それが本当の強さです。',
  },
  {
    id: 'balanced',
    name: 'バランスの取れた一歩',
    description: '3カテゴリ全てでアクション達成',
    iconName: 'StarIcon',
    color: Colors.sun,
  },
  {
    id: 'first_bloom',
    name: '最初の開花',
    description: '植物を1サイクル育て上げた',
    iconName: 'FlowerIcon',
    color: Colors.rose,
  },
  {
    id: 'week_warrior',
    name: '今週のヒーロー',
    description: '1週間で5日以上アクション',
    iconName: 'BadgeIcon',
    color: Colors.primary,
  },
];
```

## バッジチェック実装（useGardenStore.checkBadges内）
- 各バッジのconditionをチェック
- badges配列に含まれていない && 条件を満たす → 新規獲得
- 新規獲得バッジのリストを返す
- 呼び出し元（completeChallenge, addMentalWork, addDoneLog）で
  AchievementModal をキュー管理して表示
```

---

## Step 12: テスト & ビルド準備

```
ゆるスタのテストとビルド準備を行ってください。

## 1. 全フロー動作確認
以下のフローが一通り動作するか確認:

### フローA: ハッピーパス
起動 → オンボーディング完了 → ホーム表示 →
チャレンジ設定 → チャレンジ達成 → ポイント加算 → 植物成長 →
できたこと記録 → 週次振り返り表示

### フローB: できなかった日
ホーム（夜、未達成）→ 自分責めリセットワーク →
ポイント加算（メンタルワークも同等ポイント）→
明日の一歩先取り → 翌日のチャレンジに反映

### フローC: バッジ獲得
自分責めリセット3回目 → 「自分にやさしくできた」バッジ獲得 →
AchievementModal表示

## 2. eas.json
```json
{
  "cli": { "version": ">= 13.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": { "simulator": true }
    },
    "preview": {
      "distribution": "internal",
      "ios": { "simulator": false }
    },
    "production": {
      "autoIncrement": true
    }
  }
}
```

## 3. app.config.ts
```typescript
export default {
  expo: {
    name: 'ゆるスタ',
    slug: 'yurusuta',
    version: '1.0.0',
    scheme: 'yurusuta',
    orientation: 'portrait',
    icon: './assets/icon.png',           // SproutIcon の緑背景版
    splash: {
      image: './assets/splash.png',      // SproutIcon + Colors.background
      resizeMode: 'contain',
      backgroundColor: '#F7F5F0',
    },
    ios: {
      bundleIdentifier: 'com.yurusuta.app',
      supportsTablet: false,
      infoPlist: {
        NSUserNotificationUsageDescription: 'ゆるチャレンジのリマインドに使用します',
      },
    },
    android: {
      package: 'com.yurusuta.app',
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#F7F5F0',
      },
    },
    plugins: ['expo-router', 'expo-font', 'expo-notifications'],
  },
};
```

## 4. プレースホルダーアイコン生成
- アプリアイコン: 1024x1024, 緑の丸背景(#6B9E6B) + 白いSproutIconシルエット
- スプラッシュ: Colors.background背景 + 中央にSproutIcon(80px, Colors.green)
- react-native-svgを使ってNode.jsスクリプトでPNG生成するか、
  Expoのデフォルトアイコンをプレースホルダーとして使用

## 5. README.md
- プロジェクト概要（ゆるスタとは）
- セットアップ手順（npm install, expo prebuild, etc.）
- アーキテクチャ図（テキストベース）
- ディレクトリ構成
- 画面一覧（全画面名 + 簡易説明）
- 技術スタック
- ビルド方法（EAS Build コマンド）

## 6. 初回ビルドテスト
```bash
npx eas build --platform ios --profile development
```
ビルドが通ることを確認。エラーがあれば修正。
```

---

## 想定所要時間

| Step | 内容 | 想定時間 |
|------|------|----------|
| 0 | セットアップ + SVGアイコン + ヘッダー/タブバー | 2時間 |
| 1 | DBスキーマ & 型定義 | 1時間 |
| 2 | Zustandストア5つ | 2時間 |
| 3 | 共通UIコンポーネント10個 | 2.5時間 |
| 4 | オンボーディング7画面 | 3時間 |
| 5 | ホーム画面（3状態） | 2.5時間 |
| 6 | チャレンジ画面（3ビュー） | 2.5時間 |
| 7 | メンタルワーク3画面 | 2.5時間 |
| 8 | ガーデン画面 + 成長SVG + アニメーション | 4時間 |
| 9 | ログ & 週次振り返り | 3時間 |
| 10 | 設定 & 通知 | 1.5時間 |
| 11 | 達成演出 & バッジ | 2.5時間 |
| 12 | テスト & ビルド | 1.5時間 |
| **合計** | | **約30時間** |
