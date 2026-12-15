<script setup lang="ts">
import type { ChatMessage } from '~/composables/useLanguageModel'

/** ゲームチャットコンポーネントの props */
const props = withDefaults(defineProps<{
  /** 表示するメッセージ一覧 */
  messages: readonly ChatMessage[]
  /** 入力・送信を無効化するか（ストリーミング中など） */
  disabled?: boolean
  /** 入力フィールドのプレースホルダー */
  placeholder?: string
  /** クイックリプライボタンの選択肢（探偵モード用） */
  quickReplies?: string[]
  /** AIの思考（心の声）を表示するかどうか */
  showThoughts?: boolean
  /** 「いい質問！」トグルボタンを表示するかどうか */
  showGoodQuestionToggle?: boolean
}>(), {
  disabled: false,
  placeholder: '質問を入力... (Enterで送信)',
  quickReplies: () => [],
  showThoughts: false,
  showGoodQuestionToggle: false
})

/** メッセージ送信イベント */
const emit = defineEmits<{
  send: [text: string, isGoodQuestion?: boolean]
}>()

const inputText = ref('')
const scrollEl = ref<HTMLElement>()

const isGoodQuestionActive = ref(false)

/** Web Speech API の認識結果イベント型 */
interface SpeechRecognitionResultEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}

/** Web Speech API のエラーイベント型 */
interface SpeechRecognitionErrorEventLike {
  error: string
}

/** Web Speech API のインスタンス型 */
interface SpeechRecognitionInstance {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null
  onend: (() => void) | null
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

/** Web Speech API のコンストラクタ型 */
type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

/** Web Speech API 対応ブラウザの Window 拡張型 */
interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor
  webkitSpeechRecognition?: SpeechRecognitionConstructor
}

const isSpeechSupported = ref(false)
const isRecording = ref(false)
let recognition: SpeechRecognitionInstance | null = null

onMounted(() => {
  const speechWindow = window as WindowWithSpeechRecognition
  const SpeechRecognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition
  if (SpeechRecognition) {
    isSpeechSupported.value = true
    recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'ja-JP'

    recognition.onresult = (event: SpeechRecognitionResultEventLike) => {
      const lastResult = event.results[event.results.length - 1]
      const result = lastResult?.[0]?.transcript
      if (result) {
        inputText.value = (inputText.value + ' ' + result).trim()
      }
    }

    recognition.onend = () => {
      isRecording.value = false
    }

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      console.error('Speech recognition error:', event.error)
      isRecording.value = false
    }
  }
})

onUnmounted(() => {
  if (recognition) {
    try {
      recognition.abort()
    } catch {
      // Ignore
    }
  }
})

function toggleSpeechRecognition() {
  if (!recognition) return
  if (isRecording.value) {
    recognition.stop()
  } else {
    isRecording.value = true
    try {
      recognition.start()
    } catch (e) {
      console.error('Failed to start speech recognition:', e)
      isRecording.value = false
    }
  }
}

/** 入力内容を送信する */
function handleSend() {
  const text = inputText.value.trim()
  if (!text || props.disabled) return

  let sentText = text
  if (isGoodQuestionActive.value) {
    sentText = `（いい質問！）${text}`
  }

  emit('send', sentText, isGoodQuestionActive.value)
  inputText.value = ''
  isGoodQuestionActive.value = false
}

/** クイックリプライボタンを押した時 */
function handleQuickReply(text: string) {
  if (props.disabled) return

  let sentText = text
  if (isGoodQuestionActive.value) {
    sentText = `（いい質問！）${text}`
  }

  emit('send', sentText, isGoodQuestionActive.value)
  isGoodQuestionActive.value = false
}

// メッセージが追加されたら最下部へスクロール
watch(
  () => props.messages,
  () => {
    nextTick(() => {
      if (scrollEl.value) {
        scrollEl.value.scrollTop = scrollEl.value.scrollHeight
      }
    })
  },
  { deep: true }
)
</script>

<template>
  <div class="chat-root">
    <!-- メッセージエリア -->
    <div
      ref="scrollEl"
      class="messages-scroll"
    >
      <div
        v-if="messages.length === 0"
        class="empty-hint"
      >
        <UIcon
          name="i-lucide-message-circle"
          class="text-3xl text-muted mb-2"
        />
        <p class="text-sm text-muted">
          質問をどうぞ
        </p>
      </div>

      <div
        v-for="msg in messages"
        :key="msg.id"
        :class="['msg-row', msg.role]"
      >
        <div class="msg-container">
          <div
            v-if="msg.role === 'assistant' && msg.thoughtProcess && showThoughts"
            class="thought-bubble"
          >
            <div class="thought-bubble-inner">
              <UIcon
                name="i-lucide-brain"
                class="thought-icon"
              />
              <span class="thought-text">{{ msg.thoughtProcess }}</span>
            </div>
            <div class="thought-dots">
              <span class="dot-1" />
              <span class="dot-2" />
            </div>
          </div>

          <!-- メッセージ本体 -->
          <div :class="['bubble', msg.role, { 'final-guess': msg.role === 'assistant' && msg.isFinalGuess, 'good-question': msg.role === 'assistant' && msg.isGoodQuestion }]">
            <span
              v-if="msg.role === 'assistant' && msg.isFinalGuess"
              class="final-guess-badge"
            >
              <UIcon
                name="i-lucide-sparkles"
                class="mr-1 sparkle-icon"
              />
              【真相】
            </span>
            <span
              v-if="msg.role === 'assistant' && msg.isGoodQuestion"
              class="good-question-badge"
            >
              <UIcon
                name="i-lucide-thumbs-up"
                class="mr-1 thumb-icon text-amber-500"
              />
              いい質問！
            </span>
            <span class="bubble-text">{{ msg.content }}</span>
            <span
              v-if="msg.isStreaming"
              class="stream-cursor"
              aria-hidden="true"
            >▌</span>
          </div>
        </div>
      </div>
    </div>

    <!-- クイックリプライ -->
    <div
      v-if="quickReplies.length > 0 || showGoodQuestionToggle"
      class="quick-replies-container"
    >
      <div class="quick-replies-list">
        <UButton
          v-for="reply in quickReplies"
          :key="reply"
          size="sm"
          color="neutral"
          variant="outline"
          :disabled="disabled"
          @click="handleQuickReply(reply)"
        >
          {{ reply }}
        </UButton>
      </div>

      <div
        v-if="showGoodQuestionToggle"
        class="good-question-toggle-wrapper"
      >
        <span class="toggle-label text-xs text-muted">いい質問！</span>
        <USwitch
          v-model="isGoodQuestionActive"
          size="sm"
          color="warning"
          :disabled="disabled"
        />
      </div>
    </div>

    <!-- 入力エリア -->
    <div class="input-row">
      <UButton
        v-if="isSpeechSupported"
        :color="isRecording ? 'error' : 'neutral'"
        :variant="isRecording ? 'solid' : 'ghost'"
        :icon="isRecording ? 'i-lucide-mic-off' : 'i-lucide-mic'"
        :class="['mic-btn', { 'mic-active animate-pulse': isRecording }]"
        :disabled="disabled"
        aria-label="音声入力"
        @click="toggleSpeechRecognition"
      />
      <UInput
        v-model="inputText"
        class="flex-1"
        :placeholder="isRecording ? '音声入力中... お話しください' : placeholder"
        :disabled="disabled"
        @keydown.enter.prevent="handleSend"
      />
      <UButton
        :disabled="disabled || !inputText.trim() || isRecording"
        leading-icon="i-lucide-send"
        @click="handleSend"
      >
        送信
      </UButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.chat-root {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.messages-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 0;
}

.empty-hint {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0.6;
}

.msg-row {
  display: flex;

  &.user {
    justify-content: flex-end;
  }

  &.assistant {
    justify-content: flex-start;
  }
}

.msg-container {
  display: flex;
  flex-direction: column;
  max-width: 75%;
  align-items: flex-start;
}

.msg-row.user .msg-container {
  align-items: flex-end;
}

.bubble {
  width: 100%;
  padding: 0.6rem 1rem;
  font-size: 0.9rem;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;

  &.user {
    background-color: var(--ui-primary);
    color: var(--ui-primary-contrast, white);
    border-radius: 1.2rem 1.2rem 0.3rem 1.2rem;
  }

  &.assistant {
    background-color: var(--ui-bg-elevated);
    border: 1px solid var(--ui-border);
    color: var(--ui-text);
    border-radius: 1.2rem 1.2rem 1.2rem 0.3rem;
  }

  &.assistant.final-guess {
    border: 2px solid #f59e0b;
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.05), rgba(217, 119, 6, 0.12));
    box-shadow: 0 0 15px rgba(245, 158, 11, 0.3);
    animation: gold-glow 2s infinite ease-in-out;
  }

  &.assistant.good-question {
    border: 1px dashed #d97706;
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.02), rgba(217, 119, 6, 0.06));
    box-shadow: 0 0 10px rgba(245, 158, 11, 0.1);
  }
}

.thought-bubble {
  position: relative;
  margin-bottom: 0.5rem;
  background-color: var(--ui-bg-elevated);
  border: 1px dashed #a78bfa;
  border-radius: 1rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.8rem;
  color: #7c3aed;
  animation: fadeIn 0.3s ease-out;
  max-width: 90%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

  .dark & {
    color: #c4b5fd;
    border-color: #8b5cf6;
  }
}

.thought-bubble-inner {
  display: flex;
  align-items: flex-start;
  gap: 0.35rem;
}

.thought-icon {
  font-size: 1rem;
  flex-shrink: 0;
  margin-top: 0.1rem;
  animation: pulse-icon 2s infinite ease-in-out;
}

.thought-dots {
  position: absolute;
  bottom: -8px;
  left: 20px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;

  span {
    display: block;
    background-color: var(--ui-bg-elevated);
    border: 1px dashed #a78bfa;
    border-radius: 50%;

    .dark & {
      border-color: #8b5cf6;
    }
  }
  .dot-1 {
    width: 6px;
    height: 6px;
  }
  .dot-2 {
    width: 4px;
    height: 4px;
    margin-left: -4px;
  }
}

.final-guess-badge {
  display: inline-flex;
  align-items: center;
  font-weight: 700;
  color: #d97706;
  font-size: 0.8rem;
  margin-bottom: 0.25rem;

  .dark & {
    color: #fbbf24;
  }
}

.good-question-badge {
  display: inline-flex;
  align-items: center;
  font-weight: 700;
  color: #d97706;
  font-size: 0.8rem;
  margin-bottom: 0.25rem;
  background-color: rgba(245, 158, 11, 0.08);
  padding: 0.1rem 0.4rem;
  border-radius: 0.25rem;

  .dark & {
    color: #fbbf24;
    background-color: rgba(245, 158, 11, 0.15);
  }
}

.sparkle-icon {
  animation: spin-slow 8s linear infinite;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes gold-glow {
  0%, 100% {
    box-shadow: 0 0 12px rgba(245, 158, 11, 0.25);
    border-color: rgba(245, 158, 11, 0.8);
  }
  50% {
    box-shadow: 0 0 20px rgba(245, 158, 11, 0.6);
    border-color: rgba(245, 158, 11, 1);
  }
}

@keyframes spin-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse-icon {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(0.92); }
}

.stream-cursor {
  display: inline-block;
  margin-left: 2px;
  animation: blink 0.8s step-start infinite;
}

.quick-replies-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem 0;
}

.quick-replies-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.good-question-toggle-wrapper {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
}

.input-row {
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--ui-border);
  align-items: center;
}

.mic-btn {
  flex-shrink: 0;
  transition: all 0.2s ease-in-out;
  border-radius: 9999px;
}

.mic-active {
  color: var(--color-red-500);
  box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
  animation: pulse-ring 1.5s cubic-bezier(0.215, 0.610, 0.355, 1) infinite;
}

@keyframes pulse-ring {
  0% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
  }
  70% {
    box-shadow: 0 0 0 8px rgba(239, 68, 68, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
  }
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
</style>
