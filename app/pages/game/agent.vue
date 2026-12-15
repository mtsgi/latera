<script setup lang="ts">
import type { TabsItem } from '@nuxt/ui'
import { buildAgentPageUrl, buildAgentRequestPrompt } from '~/utils/prompts'
import type { AgentMode } from '~/utils/prompts'

useHead({ title: 'エージェントモード | Latera' })

/** 遊び方ステップ定義型 */
interface GuideStep {
  /** ステップ番号 */
  number: string
  /** ステップ見出し */
  title: string
  /** ステップ説明 */
  description: string
}

/** エージェントモード表示設定型 */
interface AgentModeConfig {
  /** モード識別子 */
  id: AgentMode
  /** タブ表示名 */
  label: string
  /** モード正式名 */
  title: string
  /** アイコン名 */
  icon: string
  /** バッジ・アクセントカラー */
  color: 'primary' | 'secondary' | 'warning'
  /** 概要（1行） */
  summary: string
  /** 詳細説明 */
  description: string
  /** AIの役割ラベル */
  aiRole: string
  /** プロンプトカード見出し */
  promptHeading: string
  /** プロンプト導入文 */
  promptIntro: string
  /** URL注意アラートの色 */
  urlAlertColor: 'warning' | 'info'
  /** URL注意アラートのアイコン */
  urlAlertIcon: string
  /** URL注意アラートのタイトル */
  urlAlertTitle: string
  /** URL注意アラートの本文 */
  urlAlertDescription: string
  /** 遊び方ステップ一覧 */
  steps: readonly GuideStep[]
}

/** モード別表示設定 */
const AGENT_MODE_CONFIGS: Record<AgentMode, AgentModeConfig> = {
  classic: {
    id: 'classic',
    label: '王道',
    title: '王道モード',
    icon: 'i-lucide-book-open',
    color: 'primary',
    summary: '既存問題集から出題',
    description: 'Latera に用意された定番問題集から外部AIが問題を取得して出題します。安定したクオリティでウミガメのスープを楽しめます。',
    aiRole: '出題者',
    promptHeading: '出題依頼プロンプト',
    promptIntro: '以下のプロンプトをコピーして、ChatGPT・Muse などの外部AIエージェントに貼り付けてください。',
    urlAlertColor: 'warning',
    urlAlertIcon: 'i-lucide-eye-off',
    urlAlertTitle: 'プロンプト内のURLはご自身で開かないでください',
    urlAlertDescription: 'URL先はAIエージェント専用のページであり、問題の真相が掲載されています。ネタバレを防ぐため、URLは外部AIエージェントにのみ渡してください。',
    steps: [
      {
        number: '1',
        title: '出題依頼プロンプトをコピー',
        description: '下の「プロンプトをコピー」ボタンをタップして、外部AI向けの出題依頼文をコピーします。'
      },
      {
        number: '2',
        title: 'ブラウザ操作可能なAIへ貼り付けて送信',
        description: 'ChatGPT や Muse など、Webページを開ける外部AIエージェントのチャットにそのまま貼り付けて送信します。'
      },
      {
        number: '3',
        title: 'AIがLateraから問題を取得して出題',
        description: 'AIが専用ページから問題・真相・ルールを読み取り、プレイヤーには「状況文」だけを提示します。'
      },
      {
        number: '4',
        title: 'チャット上で質問して真相を推理',
        description: '「はい」「いいえ」「関係ありません」で答えられる質問を繰り返して、真相を解き明かしましょう。'
      }
    ]
  },
  infinite: {
    id: 'infinite',
    label: '無限',
    title: '無限モード',
    icon: 'i-lucide-sparkles',
    color: 'secondary',
    summary: '新しい問題を生成して出題',
    description: '外部AIが Latera の問題生成ガイドラインを読み取り、その場で新しいオリジナル問題を作成して出題します。何度でも新しい謎に挑戦できます。',
    aiRole: '問題生成・出題者',
    promptHeading: '出題依頼プロンプト',
    promptIntro: '以下のプロンプトをコピーして、ChatGPT・Muse などの外部AIエージェントに貼り付けてください。',
    urlAlertColor: 'warning',
    urlAlertIcon: 'i-lucide-eye-off',
    urlAlertTitle: 'プロンプト内のURLは外部AIエージェントに渡してください',
    urlAlertDescription: 'URL先はAIエージェント向けの問題生成ガイドラインと参考サンプル（真相含む）を掲載した専用ページです。ご自身では開かず、外部AIエージェントに渡してご利用ください。',
    steps: [
      {
        number: '1',
        title: '出題依頼プロンプトをコピー',
        description: '下の「プロンプトをコピー」ボタンをタップして、無限モード用の出題依頼文をコピーします。'
      },
      {
        number: '2',
        title: 'ブラウザ操作可能なAIへ貼り付けて送信',
        description: 'ChatGPT や Muse など、Webページを開ける外部AIエージェントのチャットにそのまま貼り付けて送信します。'
      },
      {
        number: '3',
        title: 'AIが新しいオリジナル問題を生成して出題',
        description: 'AIが専用ページのガイドラインと整合性ルールに従って1問生成し、プレイヤーには「状況文」だけを提示します。'
      },
      {
        number: '4',
        title: 'チャット上で質問して真相を推理',
        description: '「はい」「いいえ」「関係ありません」で答えられる質問を繰り返して真相を当てましょう。別の問題もその場で生成できます。'
      }
    ]
  },
  detective: {
    id: 'detective',
    label: '探偵AI',
    title: '探偵AIモード',
    icon: 'i-lucide-search',
    color: 'warning',
    summary: 'プレイヤーが考えた謎を推理',
    description: 'あなたが考えた謎の状況文を伝え、外部AIに探偵（回答者）として真相を推理してもらう逆転モードです。自然な会話で質問に答えながら遊べます。',
    aiRole: '回答者',
    promptHeading: '推理依頼プロンプト',
    promptIntro: '以下のプロンプトをコピーして、ChatGPT・Muse などの外部AIエージェントに貼り付けてください。',
    urlAlertColor: 'info',
    urlAlertIcon: 'i-lucide-info',
    urlAlertTitle: 'URLは外部AIエージェントに渡してご利用ください',
    urlAlertDescription: 'URL先はAIエージェント向けの推理・進行ルール専用ページです。チャット開始後、AIには「状況文」だけを伝え、真相は教えずに質問へ回答してください。',
    steps: [
      {
        number: '1',
        title: '推理依頼プロンプトをコピー',
        description: '下の「プロンプトをコピー」ボタンをタップして、探偵AIモード用の推理依頼文をコピーします。'
      },
      {
        number: '2',
        title: 'ブラウザ操作可能なAIへ貼り付けて送信',
        description: 'ChatGPT や Muse など、Webページを開ける外部AIエージェントのチャットにそのまま貼り付けて送信します。'
      },
      {
        number: '3',
        title: 'あなたが考えた謎の「状況文」を伝える',
        description: 'AIがルールを確認して状況文を求めてくるので、問題文（状況文）だけを伝えます。真相は伝えないでください。'
      },
      {
        number: '4',
        title: 'AIの質問に答え、最終推理を判定する',
        description: 'AIからの質問に「はい」「いいえ」「関係ありません」（核心に迫る質問なら「いい質問！」）で答え、最終推理の正解・不正解を判定しましょう。'
      }
    ]
  }
}

/** モード切り替えタブ項目 */
const modeTabItems: TabsItem[] = [
  {
    label: AGENT_MODE_CONFIGS.classic.label,
    value: 'classic',
    icon: AGENT_MODE_CONFIGS.classic.icon
  },
  {
    label: AGENT_MODE_CONFIGS.infinite.label,
    value: 'infinite',
    icon: AGENT_MODE_CONFIGS.infinite.icon
  },
  {
    label: AGENT_MODE_CONFIGS.detective.label,
    value: 'detective',
    icon: AGENT_MODE_CONFIGS.detective.icon
  }
]

const runtimeConfig = useRuntimeConfig()
const selectedMode = ref<AgentMode>('classic')
const origin = ref('')
const copyStatus = ref<'idle' | 'copied' | 'failed'>('idle')
let copyResetTimer: ReturnType<typeof setTimeout> | null = null
let copyRequestId = 0
let isUnmounted = false

/** 現在選択中のモード表示設定 */
const activeModeConfig = computed(() => AGENT_MODE_CONFIGS[selectedMode.value])

/** 完全 URL の初期化が完了しているか */
const isUrlReady = computed(() => origin.value.length > 0)

/** 配信環境・モードに応じた AI エージェント専用ページの完全 URL */
const agentPageUrl = computed(() => buildAgentPageUrl(origin.value, runtimeConfig.app.baseURL, selectedMode.value))

/** 外部 AI エージェントへ貼り付ける依頼プロンプト */
const requestPrompt = computed(() => buildAgentRequestPrompt(agentPageUrl.value, selectedMode.value))

/** コピー状態の自動リセットタイマーを解除する */
function clearCopyResetTimer() {
  if (copyResetTimer) {
    clearTimeout(copyResetTimer)
    copyResetTimer = null
  }
}

/** タブ変更時に選択中モードを更新する */
function handleModeChange(value: string | number) {
  if (value === 'classic' || value === 'infinite' || value === 'detective') {
    selectedMode.value = value
  }
}

watch(selectedMode, () => {
  copyRequestId += 1
  clearCopyResetTimer()
  copyStatus.value = 'idle'
}, { flush: 'sync' })

onMounted(() => {
  origin.value = window.location.origin
})

onUnmounted(() => {
  isUnmounted = true
  copyRequestId += 1
  clearCopyResetTimer()
})

/**
 * Clipboard API 未対応環境向けのフォールバックコピーを実行する
 * @param text コピー対象テキスト
 */
function fallbackCopyText(text: string): boolean {
  if (typeof document === 'undefined') return false

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.left = '-9999px'
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()

  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    document.body.removeChild(textarea)
  }
}

/** 選択中モードの依頼プロンプトをクリップボードへコピーする */
async function copyPrompt() {
  if (!isUrlReady.value) return

  const targetPrompt = requestPrompt.value
  const targetMode = selectedMode.value
  const requestId = ++copyRequestId
  clearCopyResetTimer()

  /** このコピー処理が最新かつ有効であるかを判定する */
  const isCurrentRequest = () => !isUnmounted && requestId === copyRequestId && selectedMode.value === targetMode

  let succeeded = false

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(targetPrompt)
      succeeded = true
    } catch {
      succeeded = false
    }
  }

  if (!isCurrentRequest()) return

  if (!succeeded) {
    succeeded = fallbackCopyText(targetPrompt)
  }

  if (!isCurrentRequest()) return

  if (succeeded) {
    copyStatus.value = 'copied'
    copyResetTimer = setTimeout(() => {
      if (!isCurrentRequest()) return
      copyStatus.value = 'idle'
      copyResetTimer = null
    }, 2500)
  } else {
    copyStatus.value = 'failed'
  }
}
</script>

<template>
  <div class="game-page">
    <div class="agent-guide-layout">
      <!-- ヘッダー -->
      <header class="guide-header">
        <div class="header-icon-wrap">
          <UIcon
            name="i-lucide-bot"
            class="page-icon"
          />
        </div>
        <UBadge
          color="info"
          variant="soft"
          size="md"
        >
          Prompt API 不要・スマホ対応
        </UBadge>
        <h1>
          エージェントモード
        </h1>
        <p class="screen-desc">
          ChatGPT や Muse などのブラウザ操作可能な外部AIエージェントを使って、王道・無限・探偵AIの3種類すべての遊び方でウミガメのスープを楽しめるモードです。<br>
          Latera は問題やルールの提供元として機能し、ゲーム進行は外部AIのチャット内で完結します。
        </p>
      </header>

      <!-- 遊び方（モード）選択 -->
      <UCard class="guide-card">
        <template #header>
          <div class="card-header-row">
            <UIcon
              name="i-lucide-sliders-horizontal"
              class="text-lg text-sky-500"
            />
            <h2 class="card-heading">
              遊び方を選ぶ
            </h2>
          </div>
        </template>

        <div class="mode-selector-section">
          <UTabs
            :items="modeTabItems"
            :model-value="selectedMode"
            :content="false"
            color="info"
            size="md"
            class="mode-tabs"
            aria-label="エージェントモードの遊び方選択"
            @update:model-value="handleModeChange"
          />

          <div
            class="mode-overview"
            data-testid="agent-mode-overview"
          >
            <div class="mode-overview-header">
              <div class="mode-overview-title-row">
                <UIcon
                  :name="activeModeConfig.icon"
                  :class="['mode-overview-icon', `icon-${activeModeConfig.color}`]"
                />
                <h3 class="mode-overview-title">
                  {{ activeModeConfig.title }}
                </h3>
              </div>
              <UBadge
                :color="activeModeConfig.color"
                variant="soft"
                size="sm"
                data-testid="agent-mode-role"
              >
                AIの役割: {{ activeModeConfig.aiRole }}
              </UBadge>
            </div>
            <p
              class="mode-overview-summary"
              data-testid="agent-mode-summary"
            >
              {{ activeModeConfig.summary }}
            </p>
            <p class="mode-overview-desc">
              {{ activeModeConfig.description }}
            </p>
          </div>
        </div>
      </UCard>

      <!-- 遊び方 -->
      <UCard class="guide-card">
        <template #header>
          <div class="card-header-row">
            <UIcon
              name="i-lucide-list-ordered"
              class="text-lg text-sky-500"
            />
            <h2 class="card-heading">
              遊び方（{{ activeModeConfig.title }}）
            </h2>
          </div>
        </template>

        <ol class="steps-list">
          <li
            v-for="step in activeModeConfig.steps"
            :key="`${activeModeConfig.id}-${step.number}`"
            class="step-item"
          >
            <span
              class="step-badge"
              aria-hidden="true"
            >{{ step.number }}</span>
            <div class="step-body">
              <p class="step-title">
                {{ step.title }}
              </p>
              <p class="step-desc">
                {{ step.description }}
              </p>
            </div>
          </li>
        </ol>
      </UCard>

      <!-- 出題・推理依頼プロンプト -->
      <UCard class="guide-card">
        <template #header>
          <div class="card-header-row">
            <UIcon
              name="i-lucide-clipboard-copy"
              class="text-lg text-sky-500"
            />
            <h2
              class="card-heading"
              data-testid="prompt-card-heading"
            >
              {{ activeModeConfig.promptHeading }}
            </h2>
          </div>
        </template>

        <div class="prompt-section">
          <p class="prompt-intro">
            {{ activeModeConfig.promptIntro }}
          </p>

          <UButton
            size="lg"
            block
            data-testid="copy-prompt-button"
            :color="copyStatus === 'copied' ? 'success' : 'primary'"
            :leading-icon="copyStatus === 'copied' ? 'i-lucide-check' : 'i-lucide-copy'"
            :disabled="!isUrlReady"
            @click="copyPrompt"
          >
            {{
              !isUrlReady
                ? 'URL を準備中...'
                : copyStatus === 'copied'
                  ? 'プロンプトをコピーしました！'
                  : 'プロンプトをコピー'
            }}
          </UButton>

          <UAlert
            v-if="copyStatus === 'failed'"
            color="error"
            variant="soft"
            icon="i-lucide-triangle-alert"
            title="自動コピーに失敗しました"
            description="お使いのブラウザではクリップボードへの自動コピーが利用できませんでした。下のプロンプト本文を長押しまたはドラッグで選択し、手動でコピーしてください。"
          />

          <div class="prompt-preview-wrap">
            <p class="preview-label">
              プロンプト内容（読み取り専用）
            </p>
            <pre
              class="prompt-preview"
              data-testid="prompt-preview"
              :aria-label="activeModeConfig.promptHeading"
            ><code>{{ requestPrompt }}</code></pre>
          </div>

          <UAlert
            :color="activeModeConfig.urlAlertColor"
            variant="soft"
            :icon="activeModeConfig.urlAlertIcon"
            :title="activeModeConfig.urlAlertTitle"
            :description="activeModeConfig.urlAlertDescription"
          />
        </div>
      </UCard>

      <!-- 注意事項 -->
      <UAlert
        color="neutral"
        variant="subtle"
        icon="i-lucide-info"
        title="ご利用にあたっての注意"
      >
        <template #description>
          <ul class="notice-list">
            <li>このモードは Prompt API や端末内AIモデルのダウンロードを必要としません。</li>
            <li>Webページの閲覧・ブラウザ操作に対応した外部AIサービス（ChatGPT、Muse 等）が必要です。サービスやプランによっては専用ページを取得できない場合があります。</li>
            <li>オンデバイスAIモードとは異なり、外部AIエージェントとの会話内容や送信したテキストの取り扱いは、利用する外部AIサービスの利用規約・プライバシーポリシーに従います。</li>
          </ul>
        </template>
      </UAlert>

      <!-- 戻るアクション -->
      <div class="footer-actions">
        <UButton
          to="/"
          color="neutral"
          variant="outline"
          leading-icon="i-lucide-arrow-left"
        >
          モード選択へ戻る
        </UButton>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.game-page {
  display: flex;
  flex-direction: column;
  min-height: calc(100dvh - 64px);
  padding: 1.5rem 1rem 2.5rem;
  max-width: 720px;
  margin: 0 auto;
  width: 100%;
}

.agent-guide-layout {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.guide-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.75rem;
  padding-top: 0.5rem;

  h1 {
    font-size: 1.5rem;
    font-weight: 700;
    margin: 0;
  }
}

.header-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4rem;
  height: 4rem;
  border-radius: 1rem;
  background-color: color-mix(in srgb, var(--color-sky-500, #0ea5e9) 15%, transparent);
  color: var(--color-sky-500, #0ea5e9);
}

.page-icon {
  font-size: 2.25rem;
}

.screen-desc {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  max-width: 34rem;
  line-height: 1.7;
  margin: 0;
}

.guide-card {
  width: 100%;
}

.card-header-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.card-heading {
  font-size: 1rem;
  font-weight: 700;
  margin: 0;
}

.mode-selector-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.mode-tabs {
  width: 100%;
}

.mode-overview {
  padding: 1rem;
  border-radius: 0.5rem;
  border: 1px solid var(--ui-border);
  background-color: var(--ui-bg-elevated);
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.mode-overview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.mode-overview-title-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mode-overview-icon {
  font-size: 1.125rem;

  &.icon-primary {
    color: var(--ui-primary);
  }

  &.icon-secondary {
    color: var(--color-violet-500, #7c3aed);
  }

  &.icon-warning {
    color: var(--color-amber-500, #f59e0b);
  }
}

.mode-overview-title {
  font-size: 0.9375rem;
  font-weight: 700;
  margin: 0;
}

.mode-overview-summary {
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0.125rem 0 0;
}

.mode-overview-desc {
  font-size: 0.8125rem;
  color: var(--ui-text-muted);
  line-height: 1.65;
  margin: 0;
}

.steps-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.step-item {
  display: flex;
  align-items: flex-start;
  gap: 0.875rem;
}

.step-badge {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 9999px;
  font-size: 0.8125rem;
  font-weight: 700;
  background-color: color-mix(in srgb, var(--color-sky-500, #0ea5e9) 15%, transparent);
  color: var(--color-sky-500, #0ea5e9);
  margin-top: 0.1rem;
}

.step-body {
  flex: 1;
}

.step-title {
  font-size: 0.9375rem;
  font-weight: 600;
  margin: 0;
}

.step-desc {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  line-height: 1.6;
  margin: 0.25rem 0 0;
}

.prompt-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.prompt-intro {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  line-height: 1.6;
  margin: 0;
}

.prompt-preview-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.preview-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ui-text-muted);
  margin: 0;
}

.prompt-preview {
  margin: 0;
  padding: 1rem;
  border-radius: 0.5rem;
  border: 1px solid var(--ui-border);
  background-color: var(--ui-bg-elevated);
  color: var(--ui-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.8125rem;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
  overflow-x: auto;
  user-select: text;
}

.notice-list {
  list-style-type: disc;
  margin: 0.25rem 0 0;
  padding-left: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  font-size: 0.8125rem;
  line-height: 1.6;
}

.footer-actions {
  display: flex;
  justify-content: center;
  padding-top: 0.25rem;
}
</style>
