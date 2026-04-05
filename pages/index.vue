<template>
  <div class="animate-in">
    <!-- Header -->
    <div class="page-header">
      <h1>Dashboard</h1>
      <p>Welcome back — pick up where you left off.</p>
    </div>

    <!-- Stats Bar -->
    <div class="stats-grid">
      <div class="stat-card card">
        <div class="stat-icon" style="background: rgba(108,99,255,0.15); color: var(--accent-light)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
          </svg>
        </div>
        <div>
          <div class="stat-num">{{ totalCourses }}</div>
          <div class="stat-desc">Total Courses</div>
        </div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon" style="background: rgba(59,130,246,0.15); color: #60a5fa">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
        </div>
        <div>
          <div class="stat-num">{{ inProgressCount }}</div>
          <div class="stat-desc">In Progress</div>
        </div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon" style="background: rgba(34,197,94,0.15); color: var(--success)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div>
          <div class="stat-num">{{ completedCourses }}</div>
          <div class="stat-desc">Completed</div>
        </div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon" style="background: rgba(245,158,11,0.15); color: var(--warning)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
          </svg>
        </div>
        <div>
          <div class="stat-num">{{ booksRead }}</div>
          <div class="stat-desc">Books Read</div>
        </div>
      </div>
    </div>

    <!-- Continue Learning -->
    <section v-if="recentItems.length > 0" class="section">
      <h2 class="section-title">Continue Learning</h2>
      <div class="recent-list">
        <NuxtLink
          v-for="item in recentItems"
          :key="item.id"
          :to="item.type === 'course' ? `/courses/${item.id}` : `/books/${item.id}`"
          class="recent-item card"
        >
          <div class="recent-icon" :class="item.type === 'course' ? 'icon-course' : 'icon-book'">
            <svg v-if="item.type === 'course'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
            <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <div class="recent-info">
            <p class="recent-title">{{ item.title }}</p>
            <p class="recent-meta">{{ item.type === 'course' ? 'Course' : 'Book' }} · {{ timeAgo(item.timestamp) }}</p>
          </div>
          <svg class="recent-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m9 18 6-6-6-6"/>
          </svg>
        </NuxtLink>
      </div>
    </section>

    <!-- Bookmarked -->
    <section v-if="bookmarkedItems.length > 0" class="section">
      <div class="flex justify-between items-center mb-4">
        <h2 class="section-title" style="margin-bottom: 0">Bookmarked</h2>
      </div>
      <div class="grid-auto">
        <CourseCard
          v-for="c in bookmarkedCoursesOverview"
          :key="c.id"
          :course="c"
        />
      </div>
    </section>

    <!-- In-Progress -->
    <section v-else class="section">
      <div class="flex justify-between items-center mb-4">
        <h2 class="section-title" style="margin-bottom: 0">In-Progress Courses</h2>
        <NuxtLink to="/courses" class="btn btn-ghost" style="font-size:13px; padding: 6px 14px;">All Courses →</NuxtLink>
      </div>
      <div v-if="inProgressCourses.length > 0" class="grid-auto">
        <CourseCard v-for="c in inProgressCourses.slice(0, 4)" :key="c.id" :course="c" />
      </div>
      <div v-else class="empty-state">
        <p>No courses in progress or bookmarked. <NuxtLink to="/courses" class="text-accent">Browse courses →</NuxtLink></p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useProgressStore } from '~/stores/progress'
import type { Course } from '~/types'

definePageMeta({ layout: 'default' })

const progressStore = useProgressStore()
const { data: allCourses } = await useFetch<Course[]>('/api/courses')

const totalCourses = computed(() => allCourses.value?.length ?? 0)

const inProgressCourses = computed(() =>
  (allCourses.value ?? []).filter(c =>
    progressStore.inProgressCourseIds.includes(c.id)
  )
)

const inProgressCount = computed(() => progressStore.inProgressCourseIds.length)

const completedCourses = computed(() =>
  (allCourses.value ?? []).filter(c =>
    progressStore.getCourseProgress(c.id, c.totalLessons) === 100
  ).length
)

const bookmarkedCoursesOverview = computed(() =>
  (allCourses.value ?? []).filter(c => progressStore.isCourseBookmarked(c.id)).slice(0, 4)
)

const bookmarkedItems = computed(() => [
  ...progressStore.bookmarkedCourses,
  ...progressStore.bookmarkedBooks
])

const booksRead = computed(() => progressStore.completedBookIds.length)
const recentItems = computed(() => progressStore.recentItems)

function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

useHead({ title: 'Dashboard — LearnBase' })
</script>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-10);
}

.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-num {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-desc {
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 500;
}

.section {
  margin-bottom: var(--space-10);
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: var(--space-5);
  letter-spacing: -0.02em;
}

.mb-4 { margin-bottom: var(--space-4); }

.recent-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.recent-item {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  text-decoration: none;
  transition: all var(--transition);
}

.recent-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-course { background: rgba(108,99,255,0.15); color: var(--accent-light); }
.icon-book { background: rgba(245,158,11,0.15); color: var(--warning); }

.recent-info { flex: 1; overflow: hidden; }

.recent-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recent-meta {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

.recent-arrow { color: var(--text-muted); flex-shrink: 0; }

.empty-state {
  padding: var(--space-8);
  text-align: center;
  color: var(--text-muted);
  border: 1px dashed var(--border);
  border-radius: var(--radius-lg);
  font-size: 14px;
}
</style>
