<template>
  <NuxtLink :to="`/books/${book.id}`" class="book-card card" @click="handleClick">
    <div class="book-spine" :style="{ background: spineColor }">
      <span class="spine-text">{{ book.title.substring(0, 30) }}</span>
    </div>
    <div class="book-info">
      <span class="badge badge-muted mb-2">{{ book.category }}</span>
      <h3 class="book-title">{{ book.title }}</h3>
      <p class="book-files">
        {{ book.files.length }} file{{ book.files.length !== 1 ? 's' : '' }}
        · {{ fileTypes }}
      </p>
      <div v-if="isRead" class="read-badge">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        Read
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import { useProgressStore } from '~/stores/progress'
import type { Book } from '~/types'

const props = defineProps<{ book: Book }>()
const progressStore = useProgressStore()
const isRead = computed(() => progressStore.isBookCompleted(props.book.id))

const COLORS = [
  '#6c63ff', '#3b82f6', '#10b981', '#f59e0b',
  '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899',
  '#14b8a6', '#f97316',
]

const spineColor = computed(() => {
  let hash = 0
  for (const c of props.book.id) hash = (hash * 31 + c.charCodeAt(0)) % COLORS.length
  return COLORS[hash]
})

const fileTypes = computed(() => {
  const exts = [...new Set(props.book.files.map(f => f.ext.toUpperCase()))].join(', ')
  return exts || 'files'
})

function handleClick() {
  progressStore.recordAccess({
    type: 'book',
    id: props.book.id,
    title: props.book.title,
  })
}
</script>

<style scoped>
.book-card {
  display: flex;
  flex-direction: row;
  overflow: hidden;
  cursor: pointer;
  text-decoration: none;
  min-height: 120px;
}

.book-spine {
  width: 12px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  writing-mode: vertical-rl;
  text-orientation: mixed;
  rotate: 180deg;
}

.spine-text {
  font-size: 9px;
  font-weight: 600;
  color: rgba(255,255,255,0.7);
  padding: var(--space-2) 0;
  overflow: hidden;
  max-height: 100%;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-info {
  flex: 1;
  padding: var(--space-4) var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.mb-2 { margin-bottom: var(--space-1); }

.book-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-files {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: auto;
}

.read-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--success);
  margin-top: var(--space-1);
}
</style>
