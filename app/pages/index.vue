<script setup lang="ts">
useHead({ title: 'Latera（ラテラ）' })
</script>

<template>
  <div>
    <div class="hero-wrapper">
      <!-- 浮遊装飾（ウミガメ・バブル） -->
      <div
        class="hero-floats"
        aria-hidden="true"
      >
        <span class="float-turtle t1">🐢</span>
        <span class="float-turtle t2">🐢</span>
        <span class="float-turtle t3">🐢</span>
        <span class="bubble b1" />
        <span class="bubble b2" />
        <span class="bubble b3" />
        <span class="bubble b4" />
        <span class="bubble b5" />
      </div>

      <UPageHero
        title="Latera（ラテラ）"
        description="オンデバイスAI「Prompt API」や外部AIエージェントと楽しめる水平思考クイズ。AIと「ウミガメのスープ」を遊ぼう！"
      />

      <!-- SVG 波エフェクト -->
      <div
        class="hero-wave-wrap"
        aria-hidden="true"
      >
        <svg
          class="hero-wave"
          viewBox="0 0 1440 80"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <path
            class="wave wave2"
            d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,50 1440,40 L1440,80 L0,80 Z"
          />
          <path
            class="wave wave1"
            d="M0,50 C240,20 480,70 720,50 C960,30 1200,70 1440,50 L1440,80 L0,80 Z"
          />
        </svg>
      </div>
    </div>

    <UPageSection id="modes">
      <div class="section-content">
        <div class="section-heading">
          <h2>モードを選んでプレイ</h2>
          <p>王道・無限・探偵AIモードは Prompt API 対応ブラウザ向け、エージェントモードは Prompt API 不要でスマホでも3種類すべての遊び方を楽しめます。</p>
        </div>
        <ModeSelector />
      </div>
    </UPageSection>

    <UPageSection>
      <UPageCTA
        title="オンデバイスAI と 外部AIエージェントの2つの遊び方"
        description="王道・無限・探偵AIモードはブラウザ組み込みのオンデバイスLLM「Prompt API」で動作し、会話内容はデバイス外に送信されません。Prompt API 非対応のスマートフォン等では、ChatGPT や Muse などの外部AIと王道・無限・探偵AIの3種類すべてを遊べる「エージェントモード」をご利用いただけます（会話の取り扱いは各外部AIサービスに準じます）。"
        variant="subtle"
        :links="[{
          label: 'エージェントモードを試す',
          to: '/game/agent',
          leadingIcon: 'i-lucide-bot',
          color: 'info',
          variant: 'soft'
        }, {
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
/* ─── Hero ラッパー ─── */
.hero-wrapper {
  position: relative;
  overflow: hidden;
}

/* ─── 浮遊装飾（ウミガメ・バブル） ─── */
.hero-floats {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}

.float-turtle {
  position: absolute;
  font-size: 2rem;
  animation: floatUpDown var(--dur, 5s) var(--delay, 0s) ease-in-out infinite;
  opacity: 0.55;
  user-select: none;

  &.t1 { left: 8%; top: 20%; --dur: 5.2s; --delay: 0s; }
  &.t2 { right: 10%; top: 35%; --dur: 6.5s; --delay: 1.2s; }
  &.t3 { left: 68%; top: 12%; --dur: 4.8s; --delay: 2.5s; font-size: 1.4rem; opacity: 0.35; }
}

.bubble {
  position: absolute;
  border-radius: 50%;
  background: color-mix(in srgb, var(--ui-primary) 20%, transparent);
  border: 1.5px solid color-mix(in srgb, var(--ui-primary) 35%, transparent);
  animation: floatUpDown var(--dur, 4s) var(--delay, 0s) ease-in-out infinite;

  &.b1 { width: 40px; height: 40px; left: 18%; bottom: 22%; --dur: 4.5s; --delay: 0.5s; }
  &.b2 { width: 22px; height: 22px; left: 38%; top: 28%; --dur: 5.8s; --delay: 1.8s; }
  &.b3 { width: 54px; height: 54px; right: 18%; bottom: 28%; --dur: 7s; --delay: 0s; opacity: 0.45; }
  &.b4 { width: 16px; height: 16px; right: 33%; top: 42%; --dur: 3.8s; --delay: 3s; }
  &.b5 { width: 30px; height: 30px; left: 53%; bottom: 18%; --dur: 6.2s; --delay: 1s; }
}

/* ─── SVG 波エフェクト ─── */
.hero-wave-wrap {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  pointer-events: none;
  z-index: 2;
  line-height: 0;
}

.hero-wave {
  display: block;
  width: 100%;
  height: 80px;
}

.wave1 {
  fill: color-mix(in srgb, var(--ui-primary) 18%, transparent);
  animation: waveFloat1 7s ease-in-out infinite;
  transform-origin: center;
}

.wave2 {
  fill: color-mix(in srgb, var(--ui-primary) 10%, transparent);
  animation: waveFloat2 10s ease-in-out infinite;
  transform-origin: center;
}

/* ─── Keyframes ─── */
@keyframes floatUpDown {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-16px); }
}

@keyframes waveFloat1 {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(-15px); }
}

@keyframes waveFloat2 {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(15px); }
}

/* ─── アクセシビリティ: モーション低減設定 ─── */
@media (prefers-reduced-motion: reduce) {
  .float-turtle,
  .bubble,
  .wave1,
  .wave2 {
    animation: none;
  }
}

/* ─── Section ─── */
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
