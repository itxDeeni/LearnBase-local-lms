<template>
  <div class="progress-wrap">
    <div class="progress-track">
      <div class="progress-fill" :style="{ width: `${clampedValue}%` }" />
    </div>
    <span v-if="showLabel" class="progress-label">{{ clampedValue }}%</span>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  value: number
  showLabel?: boolean
}>()

const clampedValue = computed(() => Math.min(100, Math.max(0, Math.round(props.value))))
</script>

<style scoped>
.progress-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
}

.progress-track {
  flex: 1;
  height: 5px;
  background: var(--border);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent), var(--accent-light));
  border-radius: var(--radius-full);
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.progress-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  min-width: 32px;
  text-align: right;
  flex-shrink: 0;
}
</style>
