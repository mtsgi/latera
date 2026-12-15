<script setup lang="ts">
import {
  AGENT_DETECTIVE_FLOW_STEPS,
  AGENT_DETECTIVE_RULES,
  AGENT_DETECTIVE_VERDICT_RULES
} from '~/utils/prompts'

definePageMeta({
  layout: 'agent'
})

useHead({
  title: 'AIエージェント専用 探偵AIモード | Latera',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' }
  ]
})
</script>

<template>
  <main class="agent-page">
    <!-- AIエージェント専用ページである旨の冒頭案内 -->
    <aside aria-label="AIエージェント専用ページの注意">
      <UAlert
        color="info"
        variant="soft"
        icon="i-lucide-info"
        title="AIエージェント専用ページ（探偵AIモード）"
        description="このページは ChatGPT や Muse などの外部AIエージェントが、ウミガメのスープの探偵（回答者）としてプレイヤーの考えた謎を推理するための専用ガイドページです。プレイヤーとのやり取りは自然な日本語の会話文で進めてください。"
      />
    </aside>

    <!-- ページ見出し -->
    <header class="agent-header">
      <div class="agent-header-text">
        <div class="header-title-row">
          <h1>Latera AIエージェント専用 探偵AIモード（推理・進行ガイド）</h1>
          <UBadge
            color="warning"
            variant="soft"
          >
            AIの役割: 回答者（探偵）
          </UBadge>
        </div>
        <p class="header-desc">
          以下の進行手順・推理ルール・最終推理ルールを読み取り、プレイヤーから状況文を受け取ったうえで1問ずつ質問し、隠された真相を解き明かしてください。
        </p>
      </div>
    </header>

    <!-- ゲーム進行手順 -->
    <section aria-labelledby="flow-heading">
      <UCard>
        <template #header>
          <h2
            id="flow-heading"
            class="section-heading"
          >
            ゲーム進行手順
          </h2>
        </template>

        <ol class="rules-list">
          <li
            v-for="(step, index) in AGENT_DETECTIVE_FLOW_STEPS"
            :key="index"
            class="rule-item"
          >
            {{ step }}
          </li>
        </ol>
      </UCard>
    </section>

    <!-- 推理・質問のルール -->
    <section aria-labelledby="rules-heading">
      <UCard>
        <template #header>
          <h2
            id="rules-heading"
            class="section-heading"
          >
            推理・質問のルール
          </h2>
        </template>

        <ol class="rules-list">
          <li
            v-for="(rule, index) in AGENT_DETECTIVE_RULES"
            :key="index"
            class="rule-item"
          >
            {{ rule }}
          </li>
        </ol>
      </UCard>
    </section>

    <!-- 最終推理と判定時のルール -->
    <section aria-labelledby="verdict-heading">
      <UCard>
        <template #header>
          <h2
            id="verdict-heading"
            class="section-heading"
          >
            最終推理と判定時のルール
          </h2>
        </template>

        <ul class="rules-list bullet-list">
          <li
            v-for="(rule, index) in AGENT_DETECTIVE_VERDICT_RULES"
            :key="index"
            class="rule-item"
          >
            {{ rule }}
          </li>
        </ul>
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

.section-heading {
  font-size: 1.0625rem;
  font-weight: 700;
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
