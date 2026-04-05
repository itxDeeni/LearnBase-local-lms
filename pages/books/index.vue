<template>
  <div class="animate-in">
    <div class="page-header">
      <h1>Books</h1>
      <p>{{ filteredBooks.length }} of {{ books.length }} books · {{ categories.length }} categories</p>
    </div>

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchBar v-model="search" placeholder="Search books…" class="search-field" />
      <div class="tag-filters">
        <button
          class="tag-btn"
          :class="{ active: showBookmarkedOnly }"
          @click="showBookmarkedOnly = !showBookmarkedOnly"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" :fill="showBookmarkedOnly ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" style="margin-right: 4px; display: inline-block; vertical-align: middle;">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
          Bookmarked
        </button>
        <button
          class="tag-btn" :class="{ active: selectedCat === '' && !showBookmarkedOnly }"
          @click="selectedCat = ''; showBookmarkedOnly = false"
        >All</button>
        <button
          v-for="cat in categories" :key="cat"
          class="tag-btn" :class="{ active: selectedCat === cat }"
          @click="selectedCat = cat; showBookmarkedOnly = false"
        >{{ cat }}</button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="pending" class="grid-auto">
      <div v-for="i in 8" :key="i" class="skeleton" style="height: 120px;" />
    </div>

    <!-- Empty -->
    <div v-else-if="filteredBooks.length === 0" class="empty-state">
      No books match your search.
    </div>

    <!-- Grid -->
    <div v-else class="grid-auto-sm">
      <BookCard v-for="book in filteredBooks" :key="book.id" :book="book" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useProgressStore } from '~/stores/progress'
import type { Book } from '~/types'

definePageMeta({ layout: 'default' })

const { data: books, pending } = await useFetch<Book[]>('/api/books')
const progressStore = useProgressStore()

const search = ref('')
const selectedCat = ref('')
const showBookmarkedOnly = ref(false)

const categories = computed(() => {
  const cats = new Set<string>()
  for (const b of books.value ?? []) cats.add(b.category)
  return [...cats].sort()
})

const filteredBooks = computed(() => {
  const q = search.value.toLowerCase()
  return (books.value ?? []).filter(b => {
    const matchesSearch = !q || b.title.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
    const matchesCat = !selectedCat.value || b.category === selectedCat.value
    const matchesBookmark = !showBookmarkedOnly.value || progressStore.isBookBookmarked(b.id)
    return matchesSearch && matchesCat && matchesBookmark
  })
})

useHead({ title: 'Books — LearnBase' })
</script>

<style scoped>
.toolbar {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}
.search-field { max-width: 400px; }
.tag-filters { display: flex; gap: var(--space-2); flex-wrap: wrap; }
.tag-btn {
  padding: 5px 14px;
  border-radius: var(--radius-full);
  background: var(--bg-card);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition);
}
.tag-btn:hover { border-color: var(--border-strong); color: var(--text-primary); }
.tag-btn.active { background: var(--accent); border-color: var(--accent); color: #fff; }
.empty-state {
  padding: var(--space-12);
  text-align: center;
  color: var(--text-muted);
  border: 1px dashed var(--border);
  border-radius: var(--radius-lg);
}
</style>
