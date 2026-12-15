<script setup lang="ts">
import {
  AGENT_INFINITE_CONSISTENCY_RULES,
  AGENT_INFINITE_NEXT_PROBLEM_RULES,
  AGENT_INFINITE_QUIZMASTER_RULES,
  INFINITE_PROBLEM_GENERATION_CONDITIONS,
  INFINITE_SAMPLE_PROBLEM
} from '~/utils/prompts'

definePageMeta({
  layout: 'agent'
})

useHead({
  title: 'AIエージェント専用 無限モード | Latera',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' }
  ]
})
</script>

<template>
  <main class="agent-page">
    <!-- AIエージェント専用ページである旨の冒頭警告 -->
    <aside aria-label="AIエージェント専用ページの注意">
      <UAlert
        color="warning"
        variant="soft"
        icon="i-lucide-triangle-alert"
        title="AIエージェント専用ページ（無限モード・プレイヤー向けではありません）"
        description="このページは ChatGPT や Muse などの外部AIエージェントが、ウミガメのスープのオリジナル問題を自ら生成して出題するためのガイドページです。良問のサンプルには真相が含まれているため、プレイヤーご自身は閲覧しないでください。問題の生成は外部AI側で行い、Latera側でLLMは実行しません。"
      />
    </aside>

    <!-- ページ見出し -->
    <header class="agent-header">
      <div class="agent-header-text">
        <div class="header-title-row">
          <h1>Latera AIエージェント専用 無限モード（問題生成・出題ガイド）</h1>
          <UBadge
            color="secondary"
            variant="soft"
          >
            AIの役割: 問題生成・出題者
          </UBadge>
        </div>
        <p class="header-desc">
          以下の問題生成ガイドライン・良問のサンプル・整合性ルール・進行ルールを読み取り、新しいオリジナル問題と真相を1問生成したうえで、プレイヤーには「状況文」のみを提示してゲームを進行してください。
        </p>
      </div>
    </header>

    <!-- 問題生成ガイドライン -->
    <section aria-labelledby="guidelines-heading">
      <UCard>
        <template #header>
          <h2
            id="guidelines-heading"
            class="section-heading"
          >
            水平思考クイズの問題生成ガイドライン
          </h2>
        </template>

        <ul class="rules-list bullet-list">
          <li
            v-for="(condition, index) in INFINITE_PROBLEM_GENERATION_CONDITIONS"
            :key="index"
            class="rule-item"
          >
            {{ condition }}
          </li>
        </ul>
      </UCard>
    </section>

    <!-- 良問のサンプル -->
    <article aria-labelledby="sample-heading">
      <UCard>
        <template #header>
          <div class="section-header-row">
            <h2
              id="sample-heading"
              class="section-heading"
            >
              良問のサンプル（参考用）
            </h2>
            <UBadge
              color="warning"
              variant="soft"
            >
              そのまま出題しないこと
            </UBadge>
          </div>
        </template>

        <div class="problem-content">
          <p class="sample-warning">
            ※ 以下のサンプルはクオリティや構成の参考例です。この問題をそのまま出題したり、設定をわずかに変えただけの焼き直しを出題したりせず、必ず新しいオリジナル問題を1問生成してください。
          </p>

          <dl class="problem-meta">
            <div class="meta-row">
              <dt>サンプルタイトル</dt>
              <dd data-testid="sample-title">
                {{ INFINITE_SAMPLE_PROBLEM.title }}
              </dd>
            </div>
          </dl>

          <section
            class="problem-block situation-block"
            aria-labelledby="sample-situation-heading"
          >
            <h3
              id="sample-situation-heading"
              class="block-heading"
            >
              状況文の例
            </h3>
            <p
              class="block-text"
              data-testid="sample-situation"
            >
              {{ INFINITE_SAMPLE_PROBLEM.situation }}
            </p>
          </section>

          <section
            class="problem-block truth-block"
            aria-labelledby="sample-truth-heading"
          >
            <h3
              id="sample-truth-heading"
              class="block-heading truth-heading"
            >
              真相の例（参考用・プレイヤーには非公開）
            </h3>
            <p
              class="block-text"
              data-testid="sample-truth"
            >
              {{ INFINITE_SAMPLE_PROBLEM.truth }}
            </p>
          </section>
        </div>
      </UCard>
    </article>

    <!-- 状況文・真相の整合性に関するルール -->
    <section aria-labelledby="consistency-heading">
      <UCard>
        <template #header>
          <h2
            id="consistency-heading"
            class="section-heading"
          >
            状況文・真相の整合性に関するルール
          </h2>
        </template>

        <ol class="rules-list">
          <li
            v-for="(rule, index) in AGENT_INFINITE_CONSISTENCY_RULES"
            :key="index"
            class="rule-item"
          >
            {{ rule }}
          </li>
        </ol>
      </UCard>
    </section>

    <!-- 出題者向け進行ルール -->
    <section aria-labelledby="quizmaster-rules-heading">
      <UCard>
        <template #header>
          <h2
            id="quizmaster-rules-heading"
            class="section-heading"
          >
            出題者向け進行ルール
          </h2>
        </template>

        <ol class="rules-list">
          <li
            v-for="(rule, index) in AGENT_INFINITE_QUIZMASTER_RULES"
            :key="index"
            class="rule-item"
          >
            {{ rule }}
          </li>
        </ol>
      </UCard>
    </section>

    <!-- 次の問題を生成する際のルール -->
    <section aria-labelledby="next-problem-heading">
      <UCard>
        <template #header>
          <h2
            id="next-problem-heading"
            class="section-heading"
          >
            次の問題を生成する際のルール
          </h2>
        </template>

        <ol class="rules-list">
          <li
            v-for="(rule, index) in AGENT_INFINITE_NEXT_PROBLEM_RULES"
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
  flex-direction: column;
  gap: 0.5rem;
}

.agent-header-text {
  h1 {
    font-size: 1.375rem;
    font-weight: 700;
    margin: 0;
  }
}

.header-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.header-desc {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  line-height: 1.6;
  margin: 0.5rem 0 0;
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
  gap: 1rem;
}

.sample-warning {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  line-height: 1.65;
  margin: 0;
}

.problem-meta {
  display: grid;
  grid-template-columns: 1fr;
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

  &.bullet-list {
    list-style-type: disc;
  }
}

.rule-item {
  font-size: 0.9375rem;
  line-height: 1.7;
}
</style>
