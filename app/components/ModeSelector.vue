<script setup lang="ts">
/** ゲームモード定義 */
interface GameMode {
  id: string
  icon: string
  title: string
  subtitle: string
  description: string
  badge?: string
  path: string
  color: 'primary' | 'secondary' | 'warning' | 'info'
}

const modes: GameMode[] = [
  {
    id: 'classic',
    icon: 'i-lucide-book-open',
    title: '王道モード',
    subtitle: 'Classic',
    description: '定番の問題集からAIがランダムに出題。はい・いいえで質問しながら謎を解こう！',
    badge: '安定',
    path: '/game/classic',
    color: 'primary'
  },
  {
    id: 'infinite',
    icon: 'i-lucide-sparkles',
    title: '無限モード',
    subtitle: 'Infinite',
    description: 'AIがその場で問題を生成。毎回違う謎に挑む、無限のパズル体験。',
    badge: '無限',
    path: '/game/infinite',
    color: 'secondary'
  },
  {
    id: 'detective',
    icon: 'i-lucide-search',
    title: '探偵AIモード',
    subtitle: 'Detective AI',
    description: 'あなたが謎を考え、AIが探偵になって推理する！逆転の発想モード。',
    badge: '逆転',
    path: '/game/detective',
    color: 'warning'
  },
  {
    id: 'agent',
    icon: 'i-lucide-bot',
    title: 'エージェントモード',
    subtitle: 'Agent Mode',
    description: 'ChatGPT や Muse などの外部AIで王道・無限・探偵AIの3種類すべてを遊べるモード。Prompt API 不要でスマホでも楽しめます。',
    badge: 'Prompt API不要',
    path: '/game/agent',
    color: 'info'
  }
]
</script>

<template>
  <div class="modes-grid">
    <NuxtLink
      v-for="(mode, index) in modes"
      :key="mode.id"
      :to="mode.path"
      class="mode-card-link"
      :style="{ animationDelay: `${index * 0.15}s` }"
    >
      <UCard class="mode-card">
        <div class="mode-body">
          <div class="mode-header">
            <div :class="['mode-icon-wrap', `icon-${mode.color}`]">
              <UIcon
                :name="mode.icon"
                class="text-2xl"
              />
            </div>
            <UBadge
              v-if="mode.badge"
              :color="mode.color"
              variant="soft"
              size="sm"
            >{{ mode.badge }}</UBadge>
          </div>

          <div class="mode-text">
            <p class="mode-subtitle">{{ mode.subtitle }}</p>
            <h3 class="mode-title">{{ mode.title }}</h3>
            <p class="mode-desc">{{ mode.description }}</p>
          </div>

          <div class="mode-footer">
            <span class="play-label">
              プレイ
              <UIcon
                name="i-lucide-arrow-right"
                class="text-sm ml-1"
              />
            </span>
          </div>
        </div>
      </UCard>
    </NuxtLink>
  </div>
</template>

<style scoped lang="scss">
.modes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}

.mode-card-link {
  text-decoration: none;
  display: block;
  animation: fadeInUp 0.5s ease both;

  &:hover .mode-card {
    transform: translateY(-3px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }
}

.mode-card {
  height: 100%;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
}

.mode-body {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
}

.mode-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mode-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;

  &.icon-primary {
    background-color: color-mix(in srgb, var(--ui-primary) 15%, transparent);
    color: var(--ui-primary);
  }

  &.icon-secondary {
    background-color: color-mix(in srgb, var(--color-violet-500, #7c3aed) 15%, transparent);
    color: var(--color-violet-500, #7c3aed);
  }

  &.icon-warning {
    background-color: color-mix(in srgb, var(--color-amber-500, #f59e0b) 15%, transparent);
    color: var(--color-amber-500, #f59e0b);
  }

  &.icon-info {
    background-color: color-mix(in srgb, var(--color-sky-500, #0ea5e9) 15%, transparent);
    color: var(--color-sky-500, #0ea5e9);
  }
}

.mode-text {
  flex: 1;
}

.mode-subtitle {
  font-size: 0.75rem;
  color: var(--ui-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.mode-title {
  font-size: 1.125rem;
  font-weight: 700;
  margin: 0.125rem 0 0;
}

.mode-desc {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  margin-top: 0.5rem;
  line-height: 1.6;
}

.mode-footer {
  display: flex;
  justify-content: flex-end;
}

.play-label {
  display: inline-flex;
  align-items: center;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-primary);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mode-card-link {
    animation: none;
  }
}
</style>
