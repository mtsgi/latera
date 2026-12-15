<script setup lang="ts">
import { problems, getRandomProblem } from '~/data/problems'
import type { Problem } from '~/data/problems'
import { AGENT_QUIZMASTER_RULES } from '~/utils/prompts'

definePageMeta({
  layout: 'agent'
})

useHead({
  title: 'AIエージェント専用 問題ページ | Latera',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' }
  ]
})

/**
 * 現在表示中の問題データ
 * SSG / ハイドレーション一致のため初期値は先頭問題とし、クライアントマウント時にランダム選択する
 */
const currentProblem = ref<Problem>(problems[0]!)

onMounted(() => {
  currentProblem.value = getRandomProblem()
})

/** 現在表示中の問題を除外して別の問題をランダムに取得する */
function selectAnotherProblem() {
  currentProblem.value = getRandomProblem(currentProblem.value.id)
}
</script>

<template>
  <main class="agent-page">
    <!-- AIエージェント専用ページである旨の冒頭警告 -->
    <aside aria-label="AIエージェント専用ページの注意">
      <UAlert
        color="warning"
        variant="soft"
        icon="i-lucide-triangle-alert"
        title="AIエージェント専用ページ（プレイヤー向けではありません）"
        description="このページは ChatGPT や Muse などの外部AIエージェントがウミガメのスープの問題・真相・出題ルールを取得するための専用ページです。問題の真相がそのまま記載されているため、プレイヤーご自身は閲覧しないでください。なお、本ページは公開ページであり、真相の機密性を技術的に保証するものではありません。"
      />
    </aside>

    <!-- ページ見出し・問題切替アクション -->
    <header class="agent-header">
      <div class="agent-header-text">
        <h1>Latera AIエージェント専用 問題データ</h1>
        <p class="header-desc">
          以下の問題データと出題者向けルールを読み取り、プレイヤーには「状況文」のみを提示してゲームを進行してください。
        </p>
      </div>
      <UButton
        type="button"
        size="lg"
        color="primary"
        leading-icon="i-lucide-shuffle"
        @click="selectAnotherProblem"
      >
        別の問題を取得する
      </UButton>
    </header>

    <!-- 問題データ本体 -->
    <article aria-labelledby="problem-heading">
      <UCard>
        <template #header>
          <div class="section-header-row">
            <h2
              id="problem-heading"
              class="section-heading"
            >
              取得した問題
            </h2>
            <UBadge
              color="info"
              variant="soft"
            >
              問題ID: {{ currentProblem.id }}
            </UBadge>
          </div>
        </template>

        <div class="problem-content">
          <dl class="problem-meta">
            <div class="meta-row">
              <dt>問題ID</dt>
              <dd data-testid="problem-id">
                {{ currentProblem.id }}
              </dd>
            </div>
            <div class="meta-row">
              <dt>タイトル</dt>
              <dd data-testid="problem-title">
                {{ currentProblem.title }}
              </dd>
            </div>
          </dl>

          <section
            class="problem-block situation-block"
            aria-labelledby="situation-heading"
          >
            <h3
              id="situation-heading"
              class="block-heading"
            >
              状況文（プレイヤーに提示する内容）
            </h3>
            <p
              class="block-text"
              data-testid="problem-situation"
            >
              {{ currentProblem.situation }}
            </p>
          </section>

          <section
            class="problem-block truth-block"
            aria-labelledby="truth-heading"
          >
            <h3
              id="truth-heading"
              class="block-heading truth-heading"
            >
              真相（プレイヤーには非公開・正解またはギブアップ時に公開）
            </h3>
            <p
              class="block-text"
              data-testid="problem-truth"
            >
              {{ currentProblem.truth }}
            </p>
          </section>
        </div>
      </UCard>
    </article>

    <!-- 出題者向けルール -->
    <section aria-labelledby="rules-heading">
      <UCard>
        <template #header>
          <h2
            id="rules-heading"
            class="section-heading"
          >
            出題者向けルール
          </h2>
        </template>

        <ol class="rules-list">
          <li
            v-for="(rule, index) in AGENT_QUIZMASTER_RULES"
            :key="index"
            class="rule-item"
          >
            {{ rule }}
          </li>
        </ol>
      </UCard>
    </section>
  </main>
</template>

<style scoped lang="scss">
.agent-page {
  max-width: 760px;
  margin: 0 auto;
  padding: 1.5rem 1rem 2.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.agent-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.agent-header-text {
  flex: 1;
  min-width: 240px;

  h1 {
    font-size: 1.375rem;
    font-weight: 700;
    margin: 0;
  }
}

.header-desc {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  line-height: 1.6;
  margin: 0.375rem 0 0;
}

.section-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.section-heading {
  font-size: 1.0625rem;
  font-weight: 700;
  margin: 0;
}

.problem-content {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.problem-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0.875rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid var(--ui-border);
  background-color: var(--ui-bg-elevated);
}

.meta-row {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;

  dt {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--ui-text-muted);
  }

  dd {
    margin: 0;
    font-size: 0.9375rem;
    font-weight: 600;
  }
}

.problem-block {
  padding: 1rem;
  border-radius: 0.5rem;
  border: 1px solid var(--ui-border);
}

.situation-block {
  background-color: var(--ui-bg-elevated);
}

.truth-block {
  border-color: color-mix(in srgb, var(--color-amber-500, #f59e0b) 45%, var(--ui-border));
  background-color: color-mix(in srgb, var(--color-amber-500, #f59e0b) 6%, var(--ui-bg));
}

.block-heading {
  font-size: 0.875rem;
  font-weight: 700;
  margin: 0 0 0.5rem;
  color: var(--ui-text-muted);

  &.truth-heading {
    color: var(--color-amber-600, #d97706);

    :global(.dark) & {
      color: var(--color-amber-400, #fbbf24);
    }
  }
}

.block-text {
  font-size: 1rem;
  line-height: 1.75;
  margin: 0;
}

.rules-list {
  list-style-type: decimal;
  margin: 0;
  padding-left: 1.375rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.rule-item {
  font-size: 0.9375rem;
  line-height: 1.7;
}
</style>
