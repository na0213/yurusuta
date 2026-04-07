# ゆるスタ (YuruSta)

「がんばりすぎない自己実現」アプリ。ゆるマンダラで人生の地図を描き、1日1つの小さな一歩を積み重ねる。React Native + Expo + TypeScript。

## コードスタイル

- TypeScript strict モード。`any` 型禁止
- named export を使用（default export 禁止）
- コンポーネントは関数コンポーネント + React.FC は使わない（props 型を明示）
- SVGアイコンのみ使用。絵文字は一切コード内に書かない
- スタイルは StyleSheet.create() で定義。インラインスタイルは3プロパティ以内の場合のみ許可
- カラー値は直接書かず constants/colors.ts の Colors 定数を参照
- フォントは直接書かず constants/fonts.ts の Fonts 定数を参照

## コマンド

- `npx expo start`: 開発サーバー起動
- `npx expo start --ios`: iOS シミュレーターで起動
- `npx expo start --android`: Android エミュレーターで起動
- `npx eas build --platform ios --profile development`: iOS 開発ビルド
- `npx eas build --platform ios --profile preview`: TestFlight 用ビルド
- `npx expo lint`: リント実行
- `npx expo export`: プロダクションバンドル

## アーキテクチャ

- `/app`: Expo Router ページ（file-based routing）
- `/app/(tabs)`: タブナビゲーション（ホーム/チャレンジ/ガーデン/ログ/設定）
- `/app/onboarding`: オンボーディングフロー（初回のみ）
- `/app/work`: メンタルワーク画面群
- `/components/ui`: 再利用可能な共通 UI コンポーネント
- `/components/icons`: SVGアイコンコンポーネント（react-native-svg）
- `/components/layout`: AppHeader, CustomTabBar
- `/components/mandala`: マンダラ関連コンポーネント
- `/components/garden`: ゲーミフィケーション関連（植物成長SVG等）
- `/store`: Zustand ストア（SQLite をデータソースとして使用）
- `/db`: expo-sqlite スキーマ定義 & クエリ関数
- `/constants`: 色、フォント、カテゴリプリセット、植物/ペット/都道府県データ
- `/types`: 全型定義

## IMPORTANT

- データは全て端末内 SQLite に保存。サーバー通信なし。Zustand の persist ミドルウェアは使わない
- 「連続日数（ストリーク）」を表示する機能は絶対に作らない。代わりに「累計」「今月やれた日数」を使う
- ゲーミフィケーションで植物が枯れる・ペットが悲しむ等のペナルティ表現は禁止
- メンタルワーク（自分責めリセット）にもチャレンジと同等の 1.0 ポイントを付与する
- 文言は命令形禁止。「もし余裕があったら」「できる範囲で」のトーンを徹底
- 全画面の詳細仕様は @docs/prompts_v2.md を参照

## パッケージ

主要な依存: expo (SDK 52+), expo-router, zustand, expo-sqlite, react-native-reanimated, react-native-svg, expo-notifications, expo-font, expo-image
