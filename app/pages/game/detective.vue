<script setup lang="ts">
useHead({ title: '探偵AIモード | Latera' })

const { status, situation, messages, isSending, error, startGame, sendMessage, reset } = useDetectiveGame()
const { checkAvailability, modelStatus } = useLanguageModel()

const situationInput = ref('')

onMounted(async () => {
  await checkAvailability()
})

function handleStart() {
  if (situationInput.value.trim()) {
    startGame(situationInput.value)
  }
}

const QUICK_REPLIES = ['はい', 'いいえ', '関係ありません', 'わかりません']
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
        このアプリは Prompt API 対応ブラウザが必要です。
      </p>
      <UButton
        to="/"
        class="back-btn"
        variant="outline"
      >
        トップへ戻る
      </UButton>
    </div>

    <!-- アイドル：状況文入力フォーム -->
    <div
      v-else-if="status === 'idle'"
      class="idle-layout"
    >
      <div class="idle-header">
        <UIcon
          name="i-lucide-search"
          class="page-icon icon-amber"
        />
        <h1>
          探偵AIモード
        </h1>
        <p class="screen-desc">
          あなたが謎の状況を考え、AI探偵が推理で真相を解き明かします。
        </p>
      </div>

      <UCard class="input-card">
        <template #header>
          <span class="card-header-title">謎の状況を入力してください</span>
        </template>
        <div class="input-form">
          <UTextarea
            v-model="situationInput"
            placeholder="例：ある男が海辺のレストランで「ウミガメのスープ」を飲んだ。その後、男は家に帰り自殺した。"
            :rows="4"
            autoresize
            @keydown.ctrl.enter.prevent="handleStart"
          />
          <p class="input-hint">
            ※ 真相はAIに教えないでください。AIが推理で当てることを目指します。
          </p>
        </div>
        <template #footer>
          <div class="card-footer-row">
            <UAlert
              v-if="error"
              color="error"
              :description="error"
              class="alert-flex"
            />
            <UButton
              :disabled="!situationInput.trim()"
              leading-icon="i-lucide-play"
              class="btn-submit"
              @click="handleStart"
            >
              AI探偵を呼ぶ
            </UButton>
          </div>
        </template>
      </UCard>
    </div>

    <!-- ローディング -->
    <div
      v-else-if="status === 'loading'"
      class="center-screen"
    >
      <UIcon
        name="i-lucide-loader"
        class="page-icon icon-amber spin"
      />
      <p class="screen-generating">
        AI探偵が考え始めています...
      </p>
    </div>

    <!-- プレイ中：AI が質問してくる -->
    <template v-else-if="status === 'playing'">
      <div class="play-layout">
        <!-- プレイヤーの状況カード -->
        <UCard class="situation-card">
          <template #header>
            <div class="card-header-row">
              <UBadge
                color="warning"
                variant="soft"
              >
                あなたの謎
              </UBadge>
            </div>
          </template>
          <p class="situation-quote">
            "{{ situation }}"
          </p>
        </UCard>

        <div class="chat-wrapper">
          <GameChat
            :messages="messages"
            :disabled="isSending"
            :quick-replies="QUICK_REPLIES"
            placeholder="AI探偵の質問に答える..."
            @send="sendMessage"
          />
        </div>

        <div class="game-actions">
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

    <!-- 推理宣言状態 -->
    <template v-else-if="status === 'declared'">
      <div class="declared-layout">
        <div class="declared-header">
          <UIcon
            name="i-lucide-magnifying-glass"
            class="page-icon icon-amber"
          />
          <h2>
            AI探偵の推理
          </h2>
          <p class="screen-muted">
            AI探偵が真相を宣言しました
          </p>
        </div>

        <!-- 全会話履歴 -->
        <UCard class="situation-card">
          <template #header>
            <div class="card-header-row">
              <UBadge
                color="warning"
                variant="soft"
              >
                あなたの謎
              </UBadge>
            </div>
          </template>
          <p class="situation-quote">
            "{{ situation }}"
          </p>
        </UCard>

        <div class="chat-history-wrapper">
          <GameChat
            :messages="messages"
            :disabled="true"
            placeholder=""
          />
        </div>

        <UCard class="verdict-card">
          <template #header>
            <span class="card-label card-label-amber">AI探偵の推理は正しかった？</span>
          </template>
          <div class="verdict-actions">
            <UButton
              size="lg"
              color="success"
              variant="soft"
              leading-icon="i-lucide-circle-check"
              @click="reset"
            >
              正解！
            </UButton>
            <UButton
              size="lg"
              color="error"
              variant="soft"
              leading-icon="i-lucide-circle-x"
              @click="reset"
            >
              残念...
            </UButton>
          </div>
        </UCard>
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

  &.icon-amber { color: var(--color-amber-500); }
  &.icon-error { color: var(--color-red-500); }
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

.back-btn {
  margin-top: 0.75rem;
}

.idle-layout {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding-top: 2rem;
}

.idle-header {
  text-align: center;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;

  h1 {
    font-size: 1.5rem;
    font-weight: 700;
    margin: 0;
  }
}

.input-card {
  width: 100%;
  max-width: 560px;
}

.card-header-title {
  font-size: 0.875rem;
  font-weight: 600;
}

.input-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.input-hint {
  font-size: 0.75rem;
  color: var(--ui-text-muted);
  margin: 0;
}

.card-footer-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.alert-flex {
  flex: 1;
}

.btn-submit {
  margin-left: auto;
}

.play-layout {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.situation-card {
  flex-shrink: 0;
}

.card-header-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.situation-quote {
  font-size: 0.875rem;
  line-height: 1.75;
  font-style: italic;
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

.chat-history-wrapper {
  width: 100%;
  max-width: 600px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--ui-border);
  border-radius: 0.75rem;
  overflow: hidden;
  height: 280px;
}

.game-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}

.declared-layout {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  padding-top: 1rem;
}

.declared-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;

  h2 {
    font-size: 1.5rem;
    font-weight: 700;
    margin: 0;
  }
}

.card-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-muted);

  &.card-label-amber {
    color: var(--color-amber-500);
  }
}

.verdict-card {
  width: 100%;
  max-width: 600px;
}

.verdict-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  padding: 0.5rem 0;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
