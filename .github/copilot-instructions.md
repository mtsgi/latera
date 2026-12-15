このファイルは Agent 向けのリポジトリカスタム指示です。

## プロジェクト概要

**Latera（ラテラ）** — Prompt API (オンデバイス LLM) および外部 AI エージェントに対応したウミガメのスープ（水平思考クイズ）アプリ。

- **フレームワーク**: Nuxt 4 + Vue 3 + TypeScript（SSG 静的生成）
- **UI**: Nuxt UI v4（Tailwind CSS ベース）
- **AI API**: Prompt API（`window.LanguageModel`）— オンデバイス LLM（既存 3 モード）／外部 AI エージェント（エージェントモード）
- **テスト**: Vitest（unit: node 環境 / nuxt: happy-dom 環境）

## ゲームモード

| モード | ファイル | 説明 |
|---|---|---|
| 王道モード | `app/pages/game/classic.vue` | 定番問題集からランダム出題（Prompt API） |
| 無限モード | `app/pages/game/infinite.vue` | AIがその場で問題生成（Prompt API） |
| 探偵AIモード | `app/pages/game/detective.vue` | ユーザーが状況文を入力、AIが推理（Prompt API） |
| エージェントモード | `app/pages/game/agent.vue` / `app/pages/agent/{index,infinite,detective}.vue` | ChatGPT・Muse 等の外部 AI で王道・無限・探偵AIの 3 種類すべてを遊べる（Prompt API 不要） |

## 主要ファイル

- `app/data/problems.ts` — `Problem` 型・`problems[]`・`getRandomProblem(excludeId?)`
- `app/utils/prompts.ts` — 出題者・無限・探偵・エージェントモード（3 種類）用プロンプト／ルール／専用ページ URL 生成
- `app/layouts/default.vue` / `app/layouts/agent.vue` — 通常レイアウトと `/agent*` 専用ミニマルレイアウト
- `app/composables/useLanguageModel.ts` — Prompt API ラッパー、モデルダウンロード状態（**モジュールレベルシングルトン**）
- `app/composables/useClassicGame.ts` / `useInfiniteGame.ts` / `useDetectiveGame.ts` — オンデバイス AI モードのゲームロジック
- `app/components/ModelDownloadModal.vue` — ダウンロード進捗モーダル（`<Teleport to="body">`）
- `app/components/GameChat.vue` — チャットUI（ストリーミングカーソルアニメーション付き）
- `app/components/ModeSelector.vue` — トップページのモード選択カード

## Prompt API の使い方

```typescript
// useLanguageModel.ts の createSession() を使う
const { createSession, checkAvailability, modelStatus } = useLanguageModel()

// 利用可否確認（onMounted で実行）
await checkAvailability()  // _modelStatus を更新

// セッション作成（モデルダウンロードが必要な場合は自動でモーダル表示）
const session = await createSession({
  initialPrompts: [{ role: 'system', content: systemPrompt }]
})

// ストリーミング応答（reader パターンを使用）
const stream = session.promptStreaming(text)
const reader = stream.getReader()
while (true) {
  const { done, value } = await reader.read()
  if (done) break
  // value は差分テキスト（Chrome Prompt API の仕様）
  messages.value[idx].content += value
}
reader.releaseLock()

// セッション終了（onUnmounted で自動呼び出し）
session.destroy()
```

## AI 言語設定

`expectedInputs` / `expectedOutputs` は **日本語（`ja`）** を指定:
```typescript
expectedInputs: [{ type: 'text', languages: ['ja'] }]
expectedOutputs: [{ type: 'text', languages: ['ja'] }]
```

## ストリーミングの注意点

Prompt API の `promptStreaming()` は **累積テキストではなく差分テキスト** を返す。
メッセージの `content` は `=` ではなく `+=` で更新する。

## ゲーム状態型

| Composable | 状態型 | 遷移 |
|---|---|---|
| useClassicGame | `ClassicGameStatus` | `idle → loading → playing → solved` |
| useInfiniteGame | `InfiniteGameStatus` | `idle → generating → loading → playing → solved` |
| useDetectiveGame | `DetectiveGameStatus` | `idle → loading → playing → declared → solved` |

## 基本方針

- IDE 機能（ファイル読み取り、Problems、型情報）を活用して調査する。
- 設計上の分岐や不明点がある場合は、ユーザーに確認してから進める。
- interface / type / composable / store action / export 関数には日本語 JSDoc コメントを付ける。
- 実装後は README とガイド文書の差分整合を確認する。
- 仕様変更時は既存テストの維持だけでなく、必要に応じてケース追加を検討する。

## スタイリング方針

- **Nuxt UI コンポーネント** を優先使用（UCard, UButton, UInput, UProgress, UBadge 等）
- カスタムスタイルは **`<style scoped lang="scss">`** で記述
- ゲームページのルートには `min-height: calc(100dvh - 64px)` を使用
- ダークモード: Nuxt UI の CSS 変数（`--ui-bg-*`, `--ui-text`, `--ui-border` 等）を活用

