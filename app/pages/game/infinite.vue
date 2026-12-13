<script setup lang="ts">
useHead({ title: '無限モード | Latera' })

const { status, problem, messages, isSending, error, startGame, sendMessage, revealTruth, reset } = useInfiniteGame()
const { checkAvailability, modelStatus } = useLanguageModel()

onMounted(async () => {
  await checkAvailability()
})
</script>

<template>
  <div class="game-page">
    <!-- モデル利用不可エラー -->
    <div
      v-if="modelStatus === 'unavailable'"
      class="center-screen"
    >
      <UIcon
        name="i-lucide-circle-x"
        class="page-icon icon-error"
      />
      <h2>
        Prompt API が利用できません
      </h2>
      <p class="screen-desc">
        このモードは Prompt API 対応ブラウザが必要です。<br>
        非対応の端末でも、エージェントモードなら ChatGPT などの外部AIと遊べます。
      </p>
      <div class="button-group back-btn">
        <UButton
          to="/game/agent"
          color="info"
          leading-icon="i-lucide-bot"
        >
          エージェントモードで遊ぶ（Prompt API不要）
        </UButton>
        <UButton
          to="/"
          variant="outline"
        >
          トップへ戻る
        </UButton>
      </div>
    </div>

    <!-- アイドル -->
    <div
      v-else-if="status === 'idle'"
      class="center-screen"
    >
      <UIcon
        name="i-lucide-sparkles"
        class="page-icon icon-violet"
      />
      <h1>
        無限モード
      </h1>
      <p class="screen-desc mb">
        AIがその場でオリジナル問題を作成します。<br>
        毎回違う謎に挑戦してください！
      </p>
      <UAlert
        v-if="error"
        color="error"
        :description="error"
        class="alert-block"
      />
      <UButton
        size="lg"
        leading-icon="i-lucide-wand-sparkles"
        @click="startGame"
      >
        問題を生成して開始
      </UButton>
    </div>

    <!-- 問題生成中 -->
    <div
      v-else-if="status === 'generating'"
      class="center-screen"
    >
      <UIcon
        name="i-lucide-sparkles"
        class="page-icon icon-violet pulse"
      />
      <p class="screen-generating">
        AIが問題を考えています...
      </p>
      <p class="screen-muted">
        少々お待ちください
      </p>
    </div>

    <!-- AIセッション接続中 -->
    <div
      v-else-if="status === 'loading'"
      class="center-screen"
    >
      <UIcon
        name="i-lucide-loader"
        class="page-icon icon-primary spin"
      />
      <p class="screen-muted">
        ゲームセッションを準備中...
      </p>
    </div>

    <!-- プレイ中 -->
    <template v-else-if="status === 'playing' && problem">
      <div class="play-layout">
        <UCard class="situation-card">
          <template #header>
            <div class="card-header-row">
              <UBadge
                color="secondary"
                variant="soft"
              >
                AI生成問題
              </UBadge>
              <span class="card-header-title">{{ problem.title }}</span>
            </div>
          </template>
          <p class="situation-text">
            {{ problem.situation }}
          </p>
          <template #footer>
            <p class="card-footer-hint">
              「はい」「いいえ」「関係ありません」で答えます。真相を当ててください！
            </p>
          </template>
        </UCard>

        <div class="chat-wrapper">
          <GameChat
            :messages="messages"
            :disabled="isSending"
            placeholder="AIに質問する..."
            @send="sendMessage"
          />
        </div>

        <div class="game-actions">
          <UButton
            color="neutral"
            variant="outline"
            leading-icon="i-lucide-eye"
            @click="revealTruth"
          >
            答えを見る
          </UButton>
          <UButton
            color="neutral"
            variant="ghost"
            leading-icon="i-lucide-refresh-cw"
            @click="reset"
          >
            最初から
          </UButton>
        </div>
      </div>
    </template>

    <!-- 解決 -->
    <template v-else-if="status === 'solved' && problem">
      <div class="solved-layout">
        <div class="solved-header">
          <UIcon
            name="i-lucide-lightbulb"
            class="page-icon icon-amber"
          />
          <h2>
            真相
          </h2>
          <UBadge
            color="secondary"
            variant="soft"
          >
            AI生成問題
          </UBadge>
        </div>

        <UCard class="truth-card">
          <template #header>
            <span class="card-label">【状況】</span>
          </template>
          <p class="truth-text">
            {{ problem.situation }}
          </p>
        </UCard>

        <UCard class="truth-card">
          <template #header>
            <span class="card-label card-label-amber">【真相】</span>
          </template>
          <p class="truth-text truth-highlight">
            {{ problem.truth }}
          </p>
        </UCard>

        <div class="button-group">
          <UButton
            size="lg"
            leading-icon="i-lucide-wand-sparkles"
            @click="reset"
          >
            新しい問題を生成
          </UButton>
          <UButton
            size="lg"
            color="neutral"
            variant="outline"
            to="/"
          >
            モード選択へ
          </UButton>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.game-page {
  display: flex;
  flex-direction: column;
  min-height: calc(100dvh - 64px);
  padding: 1.5rem 1rem;
  max-width: 720px;
  margin: 0 auto;
  width: 100%;
}

.center-screen {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.75rem;
}

.page-icon {
  font-size: 3rem;
  margin-bottom: 0.25rem;

  &.icon-primary { color: var(--ui-primary); }
  &.icon-error { color: var(--color-red-500); }
  &.icon-amber { color: var(--color-amber-500); }
  &.icon-violet { color: var(--color-violet-500, #7c3aed); }
}

.screen-heading {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.screen-desc {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  max-width: 28rem;
  line-height: 1.6;
  margin: 0;

  &.mb {
    margin-bottom: 0.5rem;
  }
}

.screen-muted {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  margin: 0;
}

.screen-generating {
  font-weight: 600;
  margin: 0;
}

.alert-block {
  max-width: 28rem;
  width: 100%;
}

.back-btn {
  margin-top: 0.75rem;
}

.play-layout {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.card-header-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.card-header-title {
  font-size: 0.875rem;
  font-weight: 600;
}

.situation-text {
  font-size: 1rem;
  line-height: 1.75;
  font-weight: 500;
}

.card-footer-hint {
  font-size: 0.75rem;
  color: var(--ui-text-muted);
  margin: 0;
}

.chat-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ui-border);
  border-radius: 0.75rem;
  overflow: hidden;
  min-height: 340px;
  max-height: 480px;
}

.game-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  flex-shrink: 0;
}

.solved-layout {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}

.solved-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.truth-card {
  width: 100%;
  max-width: 600px;
}

.card-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-muted);

  &.card-label-amber {
    color: var(--color-amber-500);
  }
}

.truth-text {
  font-size: 0.875rem;
  line-height: 1.75;
  margin: 0;

  &.truth-highlight {
    font-weight: 500;
  }
}

.button-group {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  justify-content: center;
}

.spin {
  animation: spin 1s linear infinite;
}

.pulse {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(0.95); }
}
</style>
