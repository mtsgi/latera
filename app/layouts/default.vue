<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const route = useRoute()

/** ヘッダーナビゲーションメニュー項目 */
const items = computed<NavigationMenuItem[]>(() => [
  {
    label: '王道モード',
    to: '/game/classic',
    icon: 'i-lucide-book-open',
    active: route.path.startsWith('/game/classic')
  },
  {
    label: '無限モード',
    to: '/game/infinite',
    icon: 'i-lucide-sparkles',
    active: route.path.startsWith('/game/infinite')
  },
  {
    label: '探偵AIモード',
    to: '/game/detective',
    icon: 'i-lucide-search',
    active: route.path.startsWith('/game/detective')
  },
  {
    label: 'エージェントモード',
    to: '/game/agent',
    icon: 'i-lucide-bot',
    active: route.path.startsWith('/game/agent')
  }
])
</script>

<template>
  <div>
    <!-- モデルダウンロード進捗モーダル（オンデバイスAIモード共通） -->
    <ModelDownloadModal />

    <UHeader>
      <template #left>
        <NuxtLink
          to="/"
          class="flex items-center gap-2 font-bold text-lg tracking-tight select-none"
        >
          <UIcon
            name="i-lucide-turtle"
            class="text-2xl text-green-500"
          />
          Latera
        </NuxtLink>
      </template>

      <UNavigationMenu :items="items" />

      <template #right>
        <UColorModeButton />
      </template>

      <template #body>
        <UNavigationMenu
          :items="items"
          orientation="vertical"
          class="-mx-2.5"
        />
      </template>
    </UHeader>

    <UMain>
      <slot />
    </UMain>

    <USeparator />

    <UFooter>
      <template #left>
        <p class="text-sm text-muted">
          Latera — ウミガメのスープ（Prompt API / 外部AIエージェント対応）
        </p>
      </template>
      <template #right>
        <div class="flex gap-4">
          <NuxtLink
            to="/privacy"
            class="text-sm text-muted hover:text-default transition-colors"
          >
            プライバシーポリシー
          </NuxtLink>
          <NuxtLink
            to="/terms"
            class="text-sm text-muted hover:text-default transition-colors"
          >
            利用規約
          </NuxtLink>
        </div>
      </template>
    </UFooter>
  </div>
</template>
