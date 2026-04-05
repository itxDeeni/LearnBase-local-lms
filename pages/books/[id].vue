<template>
  <div v-if="book" class="animate-in">
    <!-- Back -->
    <NuxtLink to="/books" class="back-link">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="m15 18-6-6 6-6"/>
      </svg>
      All Books
    </NuxtLink>

    <!-- Hero -->
    <div class="book-hero card">
      <div class="book-cover" :style="{ background: coverColor }">
        <span class="cover-text">{{ book.title.substring(0, 2).toUpperCase() }}</span>
      </div>
      <div class="hero-info">
        <span class="badge badge-muted" style="margin-bottom: var(--space-3)">{{ book.category }}</span>
        <h1 class="hero-title">{{ book.title }}</h1>
        <p class="hero-meta">{{ book.files.length }} file{{ book.files.length !== 1 ? 's' : '' }}</p>
        <div v-if="isRead" class="read-status">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Marked as Read
        </div>
      </div>
      <div class="hero-actions">
        <button
          class="btn btn-ghost bookmark-btn"
          :class="{ active: isBookmarked }"
          @click="progressStore.toggleBookBookmark(book.id)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" :fill="isBookmarked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
        <button
          class="btn"
          :class="isRead ? 'btn-ghost' : 'btn-primary'"
          @click="progressStore.toggleBook(book.id)"
        >
          {{ isRead ? 'Mark as Unread' : 'Mark as Read' }}
        </button>
      </div>
    </div>

    <!-- Files -->
    <div class="files-section">
      <h2 class="files-heading">Files</h2>
      <div class="files-list">
        <div v-for="file in book.files" :key="file.filename" class="file-item card">
          <div class="file-icon" :class="`ext-${file.ext}`">
            <svg v-if="file.ext === 'pdf'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <div class="file-info">
            <p class="file-title">{{ file.title || file.filename }}</p>
            <p class="file-ext">{{ file.ext.toUpperCase() }}</p>
          </div>
          <a
            :href="getFileURL(file.filename)"
            class="btn btn-ghost"
            style="font-size: 12px; padding: 6px 14px;"
            target="_blank"
          >Read</a>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="animate-in empty-state">
    Book not found. <NuxtLink to="/books" class="text-accent">Back to books</NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { useProgressStore } from '~/stores/progress'
import type { Book } from '~/types'

definePageMeta({ layout: 'default' })

const route = useRoute()
const progressStore = useProgressStore()
const { data: books } = await useFetch<Book[]>('/api/books')

const book = computed(() => books.value?.find(b => b.id === route.params.id))
const isRead = computed(() => book.value ? progressStore.isBookCompleted(book.value.id) : false)
const isBookmarked = computed(() => book.value ? progressStore.isBookBookmarked(book.value.id) : false)

const COLORS = [
  '#6c63ff', '#3b82f6', '#10b981', '#f59e0b',
  '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899',
]

const coverColor = computed(() => {
  if (!book.value) return COLORS[0]
  let hash = 0
  for (const c of book.value.id) hash = (hash * 31 + c.charCodeAt(0)) % COLORS.length
  return `linear-gradient(135deg, ${COLORS[hash]}, ${COLORS[(hash + 2) % COLORS.length]})`
})

function getFileURL(filename: string) {
  if (!book.value) return ''
  return `/api/media?type=book&path=${encodeURIComponent(book.value.folderName + '/' + filename)}`
}

watchEffect(() => {
  if (book.value) {
    progressStore.recordAccess({ type: 'book', id: book.value.id, title: book.value.title })
    useHead({ title: `${book.value.title} — LearnBase` })
  }
})
</script>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  margin-bottom: var(--space-6);
  transition: color var(--transition);
}
.back-link:hover { color: var(--text-primary); }

.book-hero {
  display: flex;
  gap: var(--space-6);
  padding: var(--space-6);
  margin-bottom: var(--space-8);
  align-items: flex-start;
}

.book-cover {
  width: 80px;
  height: 110px;
  border-radius: var(--radius-md);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-md);
}

.cover-text {
  font-size: 22px;
  font-weight: 800;
  color: rgba(255,255,255,0.9);
  letter-spacing: -0.02em;
}

.hero-info { flex: 1; }

.hero-title {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  margin-bottom: var(--space-2);
  line-height: 1.3;
}

.hero-meta {
  font-size: 13px;
  color: var(--text-muted);
}

.read-status {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: var(--space-3);
  font-size: 13px;
  font-weight: 600;
  color: var(--success);
}

.hero-actions {
  flex-shrink: 0;
  display: flex;
  gap: var(--space-2);
}

.bookmark-btn {
  color: var(--text-muted);
  padding: 0 var(--space-4);
}
.bookmark-btn:hover { color: var(--text-primary); }
.bookmark-btn.active { color: var(--warning); }

.files-section { }

.files-heading {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: var(--space-4);
}

.files-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.file-item {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
}

.file-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(108,99,255,0.15);
  color: var(--accent-light);
}

.ext-pdf { background: rgba(239,68,68,0.15); color: #f87171; }
.ext-epub { background: rgba(34,197,94,0.15); color: var(--success); }
.ext-mobi { background: rgba(245,158,11,0.15); color: var(--warning); }

.file-info { flex: 1; overflow: hidden; }

.file-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-ext {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}

.empty-state {
  padding: var(--space-12);
  text-align: center;
  color: var(--text-muted);
  font-size: 15px;
}

@media (max-width: 640px) {
  .book-hero { flex-direction: column; }
}
</style>
