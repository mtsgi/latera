<script setup lang="ts">
const { isDownloading, downloadProgress } = useLanguageModel()
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition name="modal-fade">
        <div
          v-if="isDownloading"
          class="modal-overlay"
          aria-modal="true"
          aria-label="AIモデルダウンロード中"
        >
          <!-- オーバーレイ背景 -->
          <div class="overlay-bg" />

          <!-- モーダルパネル -->
          <div class="modal-panel">
            <UCard>
              <div class="modal-body">
                <div class="icon-wrapper">
                  <UIcon
                    name="i-lucide-cloud-download"
                    class="modal-icon"
                  />
                </div>

                <div>
                  <p class="modal-title">
                    AI モデルをダウンロード中...
                  </p>
                  <p class="modal-desc">
                    初回のみ必要です。しばらくお待ちください。
                  </p>
                </div>

                <div class="progress-wrap">
                  <UProgress
                    :value="downloadProgress"
                    class="progress-bar"
                  />
                  <p class="progress-label">
                    {{ downloadProgress }}%
                  </p>
                </div>
              </div>
            </UCard>
          </div>
        </div>
      </Transition>
    </Teleport>
  </ClientOnly>
</template>

<style scoped lang="scss">
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
}

.overlay-bg {
  position: absolute;
  inset: 0;
  background-color: rgb(0 0 0 / 60%);
  backdrop-filter: blur(4px);
}

.modal-panel {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 24rem;
  margin: 0 1rem;
  animation: modal-pop 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  padding: 1rem 0.5rem;
  text-align: center;
}

.modal-icon {
  font-size: 3rem;
  color: var(--ui-primary);
}

.modal-title {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}

.modal-desc {
  font-size: 0.875rem;
  color: var(--ui-text-muted);
  margin-top: 0.25rem;
}

.progress-wrap {
  width: 100%;
}

.progress-bar {
  margin-bottom: 0.5rem;
}

.progress-label {
  font-size: 0.875rem;
  font-family: monospace;
  color: var(--ui-text-muted);
  margin: 0;
}

@keyframes modal-pop {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4rem;
  height: 4rem;
  border-radius: 9999px;
  background-color: color-mix(in srgb, var(--color-primary-500) 15%, transparent);
}
</style>
