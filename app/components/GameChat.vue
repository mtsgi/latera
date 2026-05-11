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
}>(), {
  disabled: false,
  placeholder: '質問を入力... (Enterで送信)',
  quickReplies: () => []
})

/** メッセージ送信イベント */
const emit = defineEmits<{
  send: [text: string]
}>()

const inputText = ref('')
const scrollEl = ref<HTMLElement>()

/** 入力内容を送信する */
function handleSend() {
  const text = inputText.value.trim()
  if (!text || props.disabled) return
  emit('send', text)
  inputText.value = ''
}

/** クイックリプライボタンを押した時 */
function handleQuickReply(text: string) {
  if (props.disabled) return
  emit('send', text)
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
        <div :class="['bubble', msg.role]">
          <span class="bubble-text">{{ msg.content }}</span>
          <span
            v-if="msg.isStreaming"
            class="stream-cursor"
            aria-hidden="true"
          >▌</span>
        </div>
      </div>
    </div>

    <!-- クイックリプライ -->
    <div
      v-if="quickReplies.length > 0"
      class="quick-replies"
    >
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

    <!-- 入力エリア -->
    <div class="input-row">
      <UInput
        v-model="inputText"
        class="flex-1"
        :placeholder="placeholder"
        :disabled="disabled"
        @keydown.enter.prevent="handleSend"
      />
      <UButton
        :disabled="disabled || !inputText.trim()"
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

.bubble {
  max-width: 72%;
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
}

.stream-cursor {
  display: inline-block;
  margin-left: 2px;
  animation: blink 0.8s step-start infinite;
}

.quick-replies {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.5rem 1rem 0;
}

.input-row {
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--ui-border);
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
</style>
