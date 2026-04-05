<template>
  <NuxtLink :to="`/courses/${course.id}`" class="course-card card" @click="handleClick">
    <div class="card-top">
      <div class="card-icon" :style="{ background: iconBg }">
        <span class="card-icon-text">{{ initials }}</span>
      </div>
      <div class="card-meta">
        <div class="flex gap-2" style="flex-wrap: wrap;">
          <span v-if="course.isArchive" class="badge badge-warning">Archive</span>
          <span v-for="tag in course.tags.slice(0, 2)" :key="tag" class="badge badge-accent">{{ tag }}</span>
        </div>
        <button
          class="bookmark-btn"
          :class="{ active: isBookmarked }"
          @click.prevent="toggleBookmark"
          title="Toggle Bookmark"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" :fill="isBookmarked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </button>
      </div>
    </div>

    <div class="card-body">
      <h3 class="card-title">{{ course.title }}</h3>
      <p v-if="course.isArchive" class="card-subtitle">
        Zipped Archive File
      </p>
      <p v-else class="card-subtitle">
        {{ course.sections.length }} section{{ course.sections.length !== 1 ? 's' : '' }} •
        {{ course.totalLessons }} lesson{{ course.totalLessons !== 1 ? 's' : '' }}
      </p>
    </div>

    <div class="card-footer">
      <template v-if="!course.isArchive">
        <ProgressBar :value="progress" :show-label="true" />
        <p v-if="progress === 100" class="completed-label">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Completed!
        </p>
        <p v-else-if="progress > 0" class="in-progress-label">In Progress</p>
      </template>
      <template v-else>
        <p class="in-progress-label" style="color: var(--text-muted)">Requires extraction</p>
      </template>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import { useProgressStore } from '~/stores/progress'
import type { Course } from '~/types'

const props = defineProps<{ course: Course }>()
const progressStore = useProgressStore()

const isBookmarked = computed(() => progressStore.isCourseBookmarked(props.course.id))

const progress = computed(() =>
  progressStore.getCourseProgress(props.course.id, props.course.totalLessons)
)

const GRADIENTS = [
  'linear-gradient(135deg, #6c63ff, #a78bfa)',
  'linear-gradient(135deg, #3b82f6, #60a5fa)',
  'linear-gradient(135deg, #10b981, #34d399)',
  'linear-gradient(135deg, #f59e0b, #fbbf24)',
  'linear-gradient(135deg, #ef4444, #f87171)',
  'linear-gradient(135deg, #8b5cf6, #c084fc)',
  'linear-gradient(135deg, #06b6d4, #22d3ee)',
  'linear-gradient(135deg, #ec4899, #f472b6)',
]

const iconBg = computed(() => {
  let hash = 0
  for (const c of props.course.id) hash = (hash * 31 + c.charCodeAt(0)) % GRADIENTS.length
  return GRADIENTS[hash]
})

const initials = computed(() =>
  props.course.title.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()
)

function handleClick() {
  progressStore.recordAccess({
    type: 'course',
    id: props.course.id,
    title: props.course.title,
  })
}

function toggleBookmark() {
  progressStore.toggleCourseBookmark(props.course.id)
}
</script>

<style scoped>
.course-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  cursor: pointer;
  text-decoration: none;
}

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon-text {
  font-size: 16px;
  font-weight: 700;
  color: white;
  letter-spacing: 0.02em;
}

.card-meta {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  gap: var(--space-2);
}

.bookmark-btn {
  color: var(--text-muted);
  transition: all var(--transition);
  padding: 4px;
}
.bookmark-btn:hover { color: var(--text-primary); transform: scale(1.1); }
.bookmark-btn.active { color: var(--warning); }

.card-body {
  flex: 1;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.4;
  margin-bottom: var(--space-1);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-subtitle {
  font-size: 12px;
  color: var(--text-muted);
}

.card-footer {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.completed-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: var(--success);
}

.in-progress-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--accent-light);
}
</style>
