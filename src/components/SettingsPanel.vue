<template>
  <Transition name="backdrop-fade">
    <div v-if="isOpen" class="settings-backdrop" @click="emit('close')"></div>
  </Transition>
  <Transition name="panel-slide">
    <div v-if="isOpen" class="settings-panel glass-panel" @click.stop>
      <div class="panel-header">
        <h3>设置</h3>
      </div>

      <div class="section">
        <div class="section-title">配色方案</div>
        <div class="theme-grid">
          <button
            v-for="t in themes"
            :key="t.key"
            class="theme-chip"
            :class="{ active: t.key === activeTheme }"
            :title="t.label"
            @click="selectTheme(t.key)"
          >
            <span class="theme-swatch" :style="{ background: t.swatch }"></span>
            <span class="theme-label">{{ t.label }}</span>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUIStore } from '../stores/ui'

defineProps<{ isOpen: boolean }>()

const emit = defineEmits<{ (e: 'close'): void }>()

const ui = useUIStore()

const themes = [
  { key: 'purple', label: '优雅紫', swatch: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' },
  { key: 'ivory', label: '象牙白', swatch: 'linear-gradient(135deg, #f7f4ef, #e8e1d5, #d9cfbe)' },
  { key: 'red', label: '中国红', swatch: 'linear-gradient(135deg, #1a0808, #3d1111, #2d0808)' },
  { key: 'blue', label: '深海蓝', swatch: 'linear-gradient(135deg, #0a1628, #0f2847, #0c1d36)' },
  { key: 'green', label: '森林绿', swatch: 'linear-gradient(135deg, #0a1a0a, #0d280a, #081a08)' },
  { key: 'dark', label: '曜石黑', swatch: 'linear-gradient(135deg, #111111, #1a1a2e, #0d0d0d)' },
] as const

const activeTheme = computed(() => ui.theme)

function selectTheme(key: string): void {
  ui.setTheme(key)
}
</script>

<style scoped>
.settings-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 99;
  -webkit-app-region: no-drag;
}

.backdrop-fade-enter-active,
.backdrop-fade-leave-active {
  transition: opacity 300ms ease-out;
}

.backdrop-fade-enter-from,
.backdrop-fade-leave-to {
  opacity: 0;
}

.settings-panel {
  position: fixed;
  right: 0;
  top: 0;
  bottom: 0;
  width: 260px;
  display: flex;
  flex-direction: column;
  z-index: 100;
  border-radius: var(--radius-lg) 0 0 var(--radius-lg);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 16px 12px;
  border-bottom: 1px solid var(--panel-border);
}

.panel-header h3 {
  font-size: 15px;
  font-weight: 600;
}

.section {
  padding: 16px;
}

.section-title {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.theme-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.theme-chip {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 8px;
  border: 1px solid var(--panel-border);
  border-radius: var(--radius-sm);
  background: transparent;
  cursor: pointer;
  transition: border-color 200ms ease, background 200ms ease;
  font-family: var(--font-family);
}

.theme-chip:hover {
  background: var(--btn-hover-bg);
}

.theme-chip.active {
  border-color: var(--accent);
  background: var(--btn-hover-bg);
}

.theme-swatch {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: block;
}

.theme-label {
  font-size: 12px;
  color: var(--text-primary);
}

.panel-slide-enter-active,
.panel-slide-leave-active {
  transition: transform 300ms ease-out;
}

.panel-slide-enter-from,
.panel-slide-leave-to {
  transform: translateX(100%);
}
</style>
