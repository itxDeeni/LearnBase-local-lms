<template>
  <div class="animate-in">
    <div class="page-header">
      <h1>Courses</h1>
      <p>{{ filteredCourses.length }} of {{ courses.length }} courses</p>
    </div>

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchBar v-model="search" placeholder="Search courses…" class="search-field" />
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
          class="tag-btn"
          :class="{ active: selectedTag === '' && !showBookmarkedOnly }"
          @click="selectedTag = ''; showBookmarkedOnly = false"
        >All</button>
        <button
          v-for="tag in allTags"
          :key="tag"
          class="tag-btn"
          :class="{ active: selectedTag === tag }"
          @click="selectedTag = tag; showBookmarkedOnly = false"
        >{{ tag }}</button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="pending" class="grid-auto">
      <div v-for="i in 8" :key="i" class="skeleton" style="height: 200px;" />
    </div>

    <!-- Empty -->
    <div v-else-if="filteredCourses.length === 0" class="empty-state">
      No courses match your search.
    </div>

    <!-- Grid -->
    <div v-else class="grid-auto">
      <CourseCard
        v-for="course in filteredCourses"
        :key="course.id"
        :course="course"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useProgressStore } from '~/stores/progress'
import type { Course } from '~/types'

definePageMeta({ layout: 'default' })

const { data: courses, pending } = await useFetch<Course[]>('/api/courses')
const progressStore = useProgressStore()

const search = ref('')
const selectedTag = ref('')
const showBookmarkedOnly = ref(false)

const allTags = computed(() => {
  const tags = new Set<string>()
  for (const c of courses.value ?? []) {
    for (const t of c.tags) tags.add(t)
  }
  return [...tags].sort()
})

const filteredCourses = computed(() => {
  const q = search.value.toLowerCase()
  return (courses.value ?? []).filter(c => {
    const matchesSearch = !q || c.title.toLowerCase().includes(q) || c.tags.some(t => t.toLowerCase().includes(q))
    const matchesTag = !selectedTag.value || c.tags.includes(selectedTag.value)
    const matchesBookmark = !showBookmarkedOnly.value || progressStore.isCourseBookmarked(c.id)
    return matchesSearch && matchesTag && matchesBookmark
  })
})

useHead({ title: 'Courses — LearnBase' })
</script>

<style scoped>
.toolbar {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.search-field { max-width: 400px; }

.tag-filters {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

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
