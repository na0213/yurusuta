# ゆるスタ (YuruSta)

「がんばりすぎない自己実現」アプリ。ゆるマンダラで人生の地図を描き、1日1つの小さな一歩を積み重ねる。

## アプリ概要

ゆるスタは「三日坊主」「自己嫌悪」「完璧主義」で悩む人のためのアプリです。

- **ゆるマンダラ** — なりたい自分を中心に、8つの領域から小さな一歩を設定
- **ゆるチャレンジ** — 毎日1つだけ選んで実行。完璧じゃなくていい
- **メンタルワーク** — できなかった自分をゆるめるワーク（自分責めリセットなど）
- **ガーデン** — 一歩ごとに植物/ペット/日本一周が少しずつ進む。ペナルティなし

## 技術スタック

| カテゴリ | 技術 |
|---|---|
| Framework | React Native + Expo SDK 52+ |
| Language | TypeScript (strict mode) |
| Navigation | Expo Router (file-based routing) |
| State | Zustand (persist なし — SQLite が唯一のソース) |
| Database | expo-sqlite (端末内ローカル) |
| Animation | React Native Reanimated 3 |
| Icons | react-native-svg (カスタムSVGコンポーネント) |
| Font | Zen Maru Gothic + Noto Sans JP |
| Build | EAS Build |

## セットアップ

```bash
# 依存パッケージのインストール
npm install

# 開発サーバー起動
npx expo start

# iOS シミュレーター
npx expo start --ios

# Android エミュレーター
npx expo start --android
```

### フォントの準備

`assets/fonts/` に以下のフォントファイルを配置してください:

- `ZenMaruGothic-Bold.ttf`
- `ZenMaruGothic-Medium.ttf`
- `NotoSansJP-Regular.ttf`
- `NotoSansJP-Light.ttf`

[Google Fonts](https://fonts.google.com/) からダウンロード可能です。

## アーキテクチャ

```
┌─────────────────────────────────────────┐
│          Expo Router (app/)              │
│  ┌─────────┐  ┌──────────────────────┐  │
│  │ (tabs)/ │  │  onboarding/         │  │
│  │ work/   │  │  review/             │  │
│  └─────────┘  └──────────────────────┘  │
├─────────────────────────────────────────┤
│      AchievementProvider (Context)       │
│  AchievementModal (達成演出・バッジ表示)   │
├─────────────────────────────────────────┤
│          Zustand Stores                  │
│  useUserStore     useMandalaStore        │
│  useChallengeStore  useGardenStore       │
│  useLogStore                             │
├─────────────────────────────────────────┤
│          expo-sqlite (SQLite)            │
│  db/schema.ts       db/queries.ts        │
└─────────────────────────────────────────┘
```

## ディレクトリ構成

```
yurusuta/
├── app/
│   ├── _layout.tsx          # ルートレイアウト（DB初期化・ストア読み込み・AchievementProvider）
│   ├── (tabs)/              # メインタブ5画面
│   │   ├── index.tsx        # ホーム
│   │   ├── challenge.tsx    # ゆるチャレンジ
│   │   ├── garden.tsx       # ガーデン（ゲーミフィケーション）
│   │   ├── log.tsx          # ログ&振り返り
│   │   └── settings.tsx     # 設定
│   ├── onboarding/          # オンボーディング7画面
│   ├── work/                # メンタルワーク3画面
│   └── review/              # 週次振り返り
├── components/
│   ├── ui/                  # 共通UIコンポーネント10種
│   ├── icons/               # SVGアイコンコンポーネント（32種）
│   ├── layout/              # AppHeader, CustomTabBar
│   ├── mandala/             # MandalaGrid, MiniMandala
│   └── garden/              # AchievementModal, PlantVisual, PetVisual等
├── contexts/
│   └── AchievementContext.tsx  # 達成演出のキュー管理
├── store/                   # Zustandストア5つ
├── db/                      # SQLiteスキーマ & クエリ
├── constants/               # 色・フォント・カテゴリ・植物・バッジ等
├── types/                   # 全TypeScript型定義
└── utils/                   # UUID・日付・achievementStageOpts等
```

## 画面一覧

| 画面 | パス | 説明 |
|---|---|---|
| ウェルカム | `/onboarding/welcome` | アプリ紹介・初回起動 |
| プロフィール | `/onboarding/profile` | ニックネーム・年齢帯設定 |
| マンダラ中心 | `/onboarding/mandala-center` | なりたい自分を入力 |
| カテゴリ選択 | `/onboarding/mandala-categories` | 8領域から選択 |
| アクション設定 | `/onboarding/mandala-actions` | 小さな一歩を入力 |
| マンダラ確認 | `/onboarding/mandala-complete` | マンダラグリッド表示 |
| テーマ選択 | `/onboarding/theme-select` | 植物/ペット/日本一周 |
| ホーム | `/(tabs)/` | 挨拶・状態別カード・統計 |
| チャレンジ | `/(tabs)/challenge` | 今日のチャレンジ管理 |
| ガーデン | `/(tabs)/garden` | テーマ成長・コレクション・バッジ |
| ログ | `/(tabs)/log` | カレンダー・月次統計 |
| 設定 | `/(tabs)/settings` | 通知・マンダラ編集・テーマ変更 |
| 自分責めリセット | `/work/self-reset` | CBTベースのメンタルワーク |
| できたことログ | `/work/done-log` | 今日のできたこと記録 |
| 明日の一歩 | `/work/tomorrow` | 翌日チャレンジ先取り |
| 週次振り返り | `/review/weekly` | 週単位のまとめ |

## ビルド

```bash
# 開発ビルド (iOS シミュレーター)
npx eas build --platform ios --profile development

# TestFlight 用ビルド
npx eas build --platform ios --profile preview

# 本番ビルド
npx eas build --platform ios --profile production
```

## ポリシー

- **データ**: 全て端末内SQLiteに保存。サーバー通信なし
- **ストリーク表示禁止**: 「連続日数」は使わない。代わりに「累計」「今月やれた日数」
- **ペナルティ禁止**: 植物は枯れない。ペットは悲しまない
- **メンタルワーク**: 自分責めリセットにもチャレンジと同等の1.0ptを付与
- **文言**: 命令形禁止。「もし余裕があったら」「できる範囲で」のトーンを徹底
