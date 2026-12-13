<template>
  <div class="agent-layout">
    <div class="agent-top-bar">
      <div class="agent-top-bar-inner">
        <span class="agent-brand">
          <UIcon
            name="i-lucide-bot"
            class="text-lg text-sky-500"
          />
          Latera（AIエージェント専用）
        </span>
        <div class="agent-top-actions">
          <NuxtLink
            to="/"
            class="top-link"
          >
            トップページへ戻る
          </NuxtLink>
          <UColorModeButton size="sm" />
        </div>
      </div>
    </div>

    <div class="agent-layout-content">
      <slot />
    </div>
  </div>
</template>

<style scoped lang="scss">
.agent-layout {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.agent-top-bar {
  border-bottom: 1px solid var(--ui-border);
  background-color: var(--ui-bg);
}

.agent-top-bar-inner {
  max-width: 760px;
  margin: 0 auto;
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.agent-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ui-text-muted);
}

.agent-top-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.top-link {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  text-decoration: none;
  transition: color 0.15s ease;

  &:hover {
    color: var(--ui-text);
    text-decoration: underline;
  }
}

.agent-layout-content {
  flex: 1;
}
</style>
