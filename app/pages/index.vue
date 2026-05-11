<script setup lang="ts">
useHead({ title: 'Latera（ラテラ）' })
</script>

<template>
  <div>
    <UPageHero
      title="Latera（ラテラ）"
      description="オンデバイスAI「Prompt API」を使った水平思考クイズ。AIと「ウミガメのスープ」を楽しもう！"
    />

    <UPageSection id="modes">
      <div class="section-content">
        <div class="section-heading">
          <h2>モードを選んでプレイ</h2>
          <p>遊び方を選んでください。Prompt API 対応ブラウザが必要です。</p>
        </div>
        <ModeSelector />
      </div>
    </UPageSection>

    <UPageSection>
      <UPageCTA
        title="Powered by Prompt API"
        description="オンデバイスのLLMを使用するため、インターネット接続なしでも動作します（初回ダウンロード後）。会話内容はデバイス外に送信されません。"
        variant="subtle"
        :links="[{
          label: 'Prompt API について',
          to: 'https://developer.chrome.com/docs/ai/prompt-api',
          target: '_blank',
          trailingIcon: 'i-lucide-external-link',
          color: 'neutral',
          variant: 'outline'
        }]"
      />
    </UPageSection>
  </div>
</template>

<style scoped lang="scss">
.section-content {
  max-width: 48rem;
  margin: 0 auto;
}

.section-heading {
  text-align: center;
  margin-bottom: 2rem;

  h2 {
    font-size: 1.5rem;
    font-weight: 700;
  }

  p {
    font-size: 0.875rem;
    color: var(--ui-text-muted);
    margin-top: 0.5rem;
  }
}
</style>
