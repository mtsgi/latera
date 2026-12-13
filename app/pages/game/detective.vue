<script setup lang="ts">
useHead({ title: '探偵AIモード | Latera' })

const { status, situation, messages, isSending, error, startGame, sendMessage, continueGame, successGame, reset } = useDetectiveGame()
const { checkAvailability, modelStatus } = useLanguageModel()

const situationInput = ref('')
const showIncorrectOptions = ref(false)
const showThoughts = ref(false)

onMounted(async () => {
  await checkAvailability()
})

watch(status, (newStatus) => {
  if (newStatus !== 'declared') {
    showIncorrectOptions.value = false
  }
})

function handleStart() {
  if (situationInput.value.trim()) {
    startGame(situationInput.value)
  }
}

async function handleContinue() {
  showIncorrectOptions.value = false
  await continueGame()
}

function handleGiveUp() {
  reset()
  showIncorrectOptions.value = false
}

async function handleSuccess() {
  showIncorrectOptions.value = false
  await successGame()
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
        このモードは Prompt API 対応ブラウザが必要です。<br>
        非対応の端末でも、エージェントモードなら ChatGPT などの外部AIと遊べます。
      </p>
      <div class="unavailable-actions back-btn">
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
              <div class="toggle-container">
                <span class="toggle-label">AIの思考を表示</span>
                <USwitch
                  v-model="showThoughts"
                  size="sm"
                  color="primary"
                />
              </div>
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
            :show-thoughts="showThoughts"
            :show-good-question-toggle="true"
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

        <UCard class="situation-card">
          <template #header>
            <div class="card-header-row">
              <UBadge
                color="warning"
                variant="soft"
              >
                あなたの謎
              </UBadge>
              <div class="toggle-container">
                <span class="toggle-label">AIの思考を表示</span>
                <USwitch
                  v-model="showThoughts"
                  size="sm"
                  color="primary"
                />
              </div>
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
            :show-thoughts="showThoughts"
            placeholder=""
          />
        </div>

        <UCard class="verdict-card">
          <template #header>
            <span class="card-label card-label-amber">
              {{ showIncorrectOptions ? 'AIの推理は違いました。どうしますか？' : 'AI探偵の推理は正しかった？' }}
            </span>
          </template>
          <div class="verdict-actions">
            <template v-if="!showIncorrectOptions">
              <UButton
                size="lg"
                color="success"
                variant="soft"
                leading-icon="i-lucide-circle-check"
                @click="handleSuccess"
              >
                正解！
              </UButton>
              <UButton
                size="lg"
                color="error"
                variant="soft"
                leading-icon="i-lucide-circle-x"
                @click="showIncorrectOptions = true"
              >
                残念...
              </UButton>
            </template>
            <template v-else>
              <UButton
                size="lg"
                color="primary"
                variant="soft"
                leading-icon="i-lucide-message-square-plus"
                @click="handleContinue"
              >
                質問を続けてもらう
              </UButton>
              <UButton
                size="lg"
                color="neutral"
                variant="soft"
                leading-icon="i-lucide-log-out"
                @click="handleGiveUp"
              >
                あきらめる（終了）
              </UButton>
              <UButton
                size="lg"
                color="neutral"
                variant="ghost"
                leading-icon="i-lucide-arrow-left"
                @click="showIncorrectOptions = false"
              >
                戻る
              </UButton>
            </template>
          </div>
        </UCard>
      </div>
    </template>

    <!-- 解決（クリア）状態 -->
    <template v-else-if="status === 'solved'">
      <div class="solved-layout animate-fade-in">
        <div class="solved-header">
          <UIcon
            name="i-lucide-party-popper"
            class="page-icon icon-emerald bounce-animation"
          />
          <h2>
            謎が解明されました！
          </h2>
          <p class="screen-muted">
            AI探偵が見事に真相を解き明かしました。
          </p>
        </div>

        <UCard class="situation-card">
          <template #header>
            <div class="card-header-row">
              <UBadge
                color="success"
                variant="soft"
              >
                解決した謎
              </UBadge>
              <div class="toggle-container">
                <span class="toggle-label">AIの思考を表示</span>
                <USwitch
                  v-model="showThoughts"
                  size="sm"
                  color="primary"
                />
              </div>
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
            :show-thoughts="showThoughts"
            placeholder=""
          />
        </div>

        <UCard class="verdict-card victory-glow">
          <template #header>
            <span class="card-label card-label-emerald">
              {{ isSending ? 'AI探偵がリアクションを入力中...' : 'ゲームクリア！' }}
            </span>
          </template>
          <div class="verdict-actions">
            <UButton
              size="lg"
              color="success"
              variant="solid"
              :disabled="isSending"
              leading-icon="i-lucide-refresh-cw"
              @click="reset"
            >
              もう一度遊ぶ
            </UButton>
            <UButton
              size="lg"
              color="neutral"
              variant="outline"
              :disabled="isSending"
              to="/"
              leading-icon="i-lucide-home"
            >
              トップに戻る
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

.unavailable-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  justify-content: center;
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
  justify-content: space-between;
  width: 100%;
}

.toggle-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toggle-label {
  font-size: 0.75rem;
  color: var(--ui-text-muted);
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

.solved-layout {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  padding-top: 1rem;
}

.solved-header {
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

.icon-emerald {
  color: var(--color-emerald-500);
}

.card-label-emerald {
  color: var(--color-emerald-500);
}

.victory-glow {
  border: 2px solid #10b981;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.05), rgba(52, 211, 153, 0.12));
  box-shadow: 0 0 15px rgba(16, 185, 129, 0.3);
  animation: victory-pulse 2s infinite ease-in-out;
}

@keyframes victory-pulse {
  0%, 100% {
    box-shadow: 0 0 12px rgba(16, 185, 129, 0.25);
    border-color: rgba(16, 185, 129, 0.8);
  }
  50% {
    box-shadow: 0 0 20px rgba(16, 185, 129, 0.6);
    border-color: rgba(16, 185, 129, 1);
  }
}

.bounce-animation {
  animation: bounce 1.5s infinite ease-in-out;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
