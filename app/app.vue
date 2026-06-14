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
  }
])

useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'ja'
  }
})

const title = 'Latera（ラテラ）'
const description = 'オンデバイスAI「Prompt API」を使ったウミガメのスープ（水平思考クイズ）アプリ'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UApp>
    <!-- モデルダウンロード進捗モーダル（全画面共通） -->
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
      <NuxtPage />
    </UMain>

    <USeparator />

    <UFooter>
      <template #left>
        <p class="text-sm text-muted">
          Latera — Powered by Prompt API (オンデバイス LLM)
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
  </UApp>
</template>
