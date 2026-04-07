---
paths:
  - "components/**/*.tsx"
  - "components/**/*.ts"
---

# コンポーネント設計ルール

## 構造
- 1ファイル1コンポーネント。ファイル名はコンポーネント名と一致（PascalCase）
- props 型は同ファイル内で `interface {ComponentName}Props` として定義
- StyleSheet.create() はファイル末尾に `const styles = StyleSheet.create({...})` として配置

## SVGアイコン
- 全アイコンは components/icons/ 内に個別ファイルで定義
- 共通 props: `{ width?: number; height?: number; color?: string }`
- viewBox は "0 0 24 24"、stroke ベース、strokeWidth: 2、strokeLinecap/Linejoin: "round"
- 絵文字（Unicode emoji）は一切使わない

## デザイントーン
- 角丸: 8-14px（柔らかい印象）
- 影: `shadowOffset: {width:0, height:1}, shadowOpacity:0.03, shadowRadius:3`
- アニメーション: Reanimated 3 の withSpring / withTiming を使用。派手な動きは避ける
- 色: Colors 定数のみ使用。ハードコードされた色値は禁止

## レイアウトコンポーネント
- AppHeader: SafeAreaView 対応、height 56px、戻るボタン・タイトル・右アクション
- CustomTabBar: SafeAreaView 対応、height 60px（+SafeArea下部）、5タブ、アクティブドット
