<script setup lang="ts">
import { buildAgentPageUrl, buildAgentRequestPrompt } from '~/utils/prompts'

useHead({ title: 'エージェントモード | Latera' })

const runtimeConfig = useRuntimeConfig()
const origin = ref('')
const copyStatus = ref<'idle' | 'copied' | 'failed'>('idle')
let copyResetTimer: ReturnType<typeof setTimeout> | null = null

/** 完全 URL の初期化が完了しているか */
const isUrlReady = computed(() => origin.value.length > 0)

/** 配信環境に応じた AI エージェント専用ページの完全 URL */
const agentPageUrl = computed(() => buildAgentPageUrl(origin.value, runtimeConfig.app.baseURL))

/** 外部 AI エージェントへ貼り付ける出題依頼プロンプト */
const requestPrompt = computed(() => buildAgentRequestPrompt(agentPageUrl.value))

onMounted(() => {
  origin.value = window.location.origin
})

onUnmounted(() => {
  if (copyResetTimer) {
    clearTimeout(copyResetTimer)
    copyResetTimer = null
  }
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

/** 出題依頼プロンプトをクリップボードへコピーする */
async function copyPrompt() {
  if (!isUrlReady.value) return

  if (copyResetTimer) {
    clearTimeout(copyResetTimer)
    copyResetTimer = null
  }

  let succeeded = false

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(requestPrompt.value)
      succeeded = true
    } catch {
      succeeded = false
    }
  }

  if (!succeeded) {
    succeeded = fallbackCopyText(requestPrompt.value)
  }

  if (succeeded) {
    copyStatus.value = 'copied'
    copyResetTimer = setTimeout(() => {
      copyStatus.value = 'idle'
      copyResetTimer = null
    }, 2500)
  } else {
    copyStatus.value = 'failed'
  }
}

/** 遊び方ステップ定義 */
const steps = [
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
] as const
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
          ChatGPT や Muse などのブラウザ操作可能な外部AIエージェントを出題者として、ウミガメのスープを遊べるモードです。<br>
          Latera は問題の提供元として機能し、ゲーム進行は外部AIのチャット内で完結します。
        </p>
      </header>

      <!-- 遊び方 -->
      <UCard class="guide-card">
        <template #header>
          <div class="card-header-row">
            <UIcon
              name="i-lucide-list-ordered"
              class="text-lg text-sky-500"
            />
            <h2 class="card-heading">
              遊び方
            </h2>
          </div>
        </template>

        <ol class="steps-list">
          <li
            v-for="step in steps"
            :key="step.number"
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

      <!-- 出題依頼プロンプト -->
      <UCard class="guide-card">
        <template #header>
          <div class="card-header-row">
            <UIcon
              name="i-lucide-clipboard-copy"
              class="text-lg text-sky-500"
            />
            <h2 class="card-heading">
              出題依頼プロンプト
            </h2>
          </div>
        </template>

        <div class="prompt-section">
          <p class="prompt-intro">
            以下のプロンプトをコピーして、ChatGPT・Muse などの外部AIエージェントに貼り付けてください。
          </p>

          <UButton
            size="lg"
            block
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
              aria-label="出題依頼プロンプト"
            ><code>{{ requestPrompt }}</code></pre>
          </div>

          <UAlert
            color="warning"
            variant="soft"
            icon="i-lucide-eye-off"
            title="プロンプト内のURLはご自身で開かないでください"
            description="URL先はAIエージェント専用のページであり、問題の真相が掲載されています。ネタバレを防ぐため、URLは外部AIエージェントにのみ渡してください。"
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
            <li>既存3モード（オンデバイスAI）とは異なり、外部AIエージェントとの会話内容や送信したテキストの取り扱いは、利用する外部AIサービスの利用規約・プライバシーポリシーに従います。</li>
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
