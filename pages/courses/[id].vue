<template>
  <div v-if="course" class="animate-in">
    <!-- Back -->
    <NuxtLink to="/courses" class="back-link">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="m15 18-6-6 6-6"/>
      </svg>
      All Courses
    </NuxtLink>

    <!-- Hero -->
    <div class="course-hero card">
      <div class="hero-icon" :style="{ background: heroBg }">
        {{ initials }}
      </div>
      <div class="hero-info">
        <div class="flex gap-2" style="margin-bottom: var(--space-3); flex-wrap: wrap;">
          <span v-if="course.isArchive" class="badge badge-warning">Archive</span>
          <span v-for="tag in course.tags" :key="tag" class="badge badge-accent">{{ tag }}</span>
        </div>
        <h1 class="hero-title">{{ course.title }}</h1>
        <p class="hero-meta" v-if="!course.isArchive">
          {{ course.sections.length }} sections · {{ course.totalLessons }} lessons
        </p>
        <p class="hero-meta" v-else>
          Zipped Archive / Rar File
        </p>
        <div class="hero-progress" v-if="!course.isArchive">
          <ProgressBar :value="progress" :show-label="true" />
          <p class="progress-text">{{ completedCount }} / {{ course.totalLessons }} completed</p>
        </div>
      </div>
      <div class="hero-actions">
        <button
          class="btn btn-ghost bookmark-btn"
          :class="{ active: isBookmarked }"
          @click="toggleBookmark"
          style="font-size:12px;"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" :fill="isBookmarked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
          {{ isBookmarked ? 'Bookmarked' : 'Bookmark' }}
        </button>
        <template v-if="!course.isArchive">
          <button class="btn btn-ghost" style="font-size:12px;" @click="resetProgress">
            Reset Progress
          </button>
          <button
            v-if="progress < 100"
            class="btn btn-primary"
            @click="markAll"
          >Mark All Done</button>
        </template>
      </div>
    </div>

    <!-- Archive Message -->
    <div v-if="course.isArchive" class="archive-box card">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="archive-icon">
        <polyline points="21 8 21 21 3 21 3 8"/>
        <rect x="1" y="3" width="22" height="5"/>
        <line x1="10" y1="12" x2="14" y2="12"/>
      </svg>
      <div>
        <h3>Archive Course</h3>
        <p>This course is stored as a compressed archive file (<code>{{ course.filename }}</code>).</p>
        <p>You must extract it to your <code>Courses</code> folder to view its contents and track progress in the LMS.</p>
      </div>
    </div>

    <!-- Sections & Player -->
    <div v-else class="course-content">
      <!-- Active Player -->
      <div v-if="activeLesson && course.folderName" class="player-container card animate-in">
        <div class="player-header">
          <h3 class="player-title">{{ activeLesson.title || activeLesson.filename }}</h3>
          <button class="btn btn-ghost close-btn" @click="activeLesson = null">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <video
          v-if="activeLesson.type === 'video'"
          :src="`/api/media?type=course&path=${encodeURIComponent(course.folderName + '/' + activeLesson.key)}`"
          controls
          autoplay
          class="media-player"
          controlsList="nodownload"
          @ended="progressStore.toggleLesson(course.id, activeLesson.key)"
        ></video>
        <iframe
          v-else-if="activeLesson.type === 'pdf'"
          :src="`/api/media?type=course&path=${encodeURIComponent(course.folderName + '/' + activeLesson.key)}`"
          class="media-player pdf-viewer"
        ></iframe>
        <div v-else class="empty-state">
          Cannot preview this file type directly. Please open it from your file manager.
        </div>
      </div>

      <div class="sections-list">
      <div
        v-for="(section, si) in course.sections"
        :key="si"
        class="section-block card"
      >
        <button class="section-header" @click="toggleSection(si)">
          <div class="section-left">
            <svg
              class="section-chevron"
              :class="{ open: openSections.has(si) }"
              width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            >
              <path d="m9 18 6-6-6-6"/>
            </svg>
            <span class="section-title">{{ section.title }}</span>
          </div>
          <div class="section-right">
            <span class="section-count">{{ getSectionCompleted(si, section) }}/{{ section.lessons.length }}</span>
            <div class="section-mini-bar">
              <div
                class="section-mini-fill"
                :style="{ width: `${getSectionProgress(si, section)}%` }"
              />
            </div>
          </div>
        </button>

        <div v-if="openSections.has(si)" class="lesson-list">
          <div
            v-for="lesson in section.lessons"
            :key="lesson.key"
            class="lesson-item"
            :class="{
              done: progressStore.getCompletedLessons(course.id).has(lesson.key),
              active: activeLesson?.key === lesson.key
            }"
            @click="activeLesson = lesson"
          >
            <label class="lesson-checkbox-wrap" @click.stop>
              <input
                type="checkbox"
                class="custom-checkbox"
                :checked="progressStore.getCompletedLessons(course.id).has(lesson.key)"
                @change="progressStore.toggleLesson(course.id, lesson.key)"
              />
            </label>
            <div class="lesson-info">
              <span class="lesson-icon" :class="{ 'text-primary': activeLesson?.key === lesson.key }">
                <svg v-if="lesson.type === 'video'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
                <svg v-else-if="lesson.type === 'pdf'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
                <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/>
                </svg>
              </span>
              <span class="lesson-title">{{ lesson.title || lesson.filename }}</span>
            </div>
            <div class="play-indicator" v-if="activeLesson?.key === lesson.key">
              <span class="playing-bars"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  </div>

  <div v-else class="animate-in empty-state">
    Course not found. <NuxtLink to="/courses" class="text-accent">Back to courses</NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { useProgressStore } from '~/stores/progress'
import type { Course } from '~/types'

definePageMeta({ layout: 'default' })

const route = useRoute()
const progressStore = useProgressStore()
const { data: courses } = await useFetch<Course[]>('/api/courses')

const course = computed(() =>
  courses.value?.find(c => c.id === route.params.id)
)

const progress = computed(() =>
  course.value ? progressStore.getCourseProgress(course.value.id, course.value.totalLessons) : 0
)

const completedCount = computed(() =>
  course.value ? progressStore.getCompletedLessons(course.value.id).size : 0
)

const isBookmarked = computed(() =>
  course.value ? progressStore.isCourseBookmarked(course.value.id) : false
)

const activeLesson = ref<any>(null)
const openSections = ref<Set<number>>(new Set([0]))

function toggleSection(i: number) {
  if (openSections.value.has(i)) openSections.value.delete(i)
  else openSections.value.add(i)
}

function getSectionCompleted(si: number, section: typeof course.value.sections[number]) {
  if (!course.value) return 0
  const done = progressStore.getCompletedLessons(course.value.id)
  return section.lessons.filter(l => done.has(l.key)).length
}

function getSectionProgress(si: number, section: typeof course.value.sections[number]) {
  const total = section.lessons.length
  if (total === 0) return 0
  return Math.round((getSectionCompleted(si, section) / total) * 100)
}

function markAll() {
  if (!course.value) return
  const keys = course.value.sections.flatMap(s => s.lessons.map(l => l.key))
  progressStore.markAllLessons(course.value.id, keys)
}

function resetProgress() {
  if (!course.value) return
  progressStore.clearCourseProgress(course.value.id)
}

function toggleBookmark() {
  if (!course.value) return
  progressStore.toggleCourseBookmark(course.value.id)
}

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

const heroBg = computed(() => {
  if (!course.value) return GRADIENTS[0]
  let hash = 0
  for (const c of course.value.id) hash = (hash * 31 + c.charCodeAt(0)) % GRADIENTS.length
  return GRADIENTS[hash]
})

const initials = computed(() =>
  course.value?.title.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() ?? '??'
)

watchEffect(() => {
  if (course.value) {
    progressStore.recordAccess({ type: 'course', id: course.value.id, title: course.value.title })
    useHead({ title: `${course.value.title} — LearnBase` })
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

.course-hero {
  display: flex;
  gap: var(--space-6);
  padding: var(--space-6);
  margin-bottom: var(--space-8);
  align-items: flex-start;
}

.hero-icon {
  width: 72px;
  height: 72px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}

.hero-info { flex: 1; }

.hero-title {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  margin-bottom: var(--space-2);
}

.hero-meta {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: var(--space-4);
}

.hero-progress { max-width: 360px; }

.progress-text {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: var(--space-2);
}

.hero-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  align-items: flex-end;
}

.bookmark-btn {
  color: var(--text-muted);
}
.bookmark-btn:hover { color: var(--text-primary); }
.bookmark-btn.active { color: var(--warning); }

.course-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.player-container {
  overflow: hidden;
  background: var(--surface-light);
}

.player-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.player-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-right: var(--space-4);
}

.close-btn {
  padding: 4px;
  min-height: 0;
  height: auto;
  border-radius: var(--radius);
}
.close-btn:hover { background: rgba(255,255,255,0.1); }

.media-player {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  outline: none;
  display: block;
}

.pdf-viewer {
  aspect-ratio: auto;
  height: 70vh;
  min-height: 500px;
  border: none;
}

.sections-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.archive-box {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  padding: var(--space-6);
  background: rgba(245,158,11,0.05);
  border-color: rgba(245,158,11,0.2);
}

.archive-icon {
  color: var(--warning);
  flex-shrink: 0;
  margin-top: 4px;
}

.archive-box h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--warning);
  margin-bottom: var(--space-1);
}

.archive-box p {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: var(--space-1);
}

.archive-box code {
  background: rgba(255,255,255,0.08);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 13px;
  color: var(--text-primary);
}

.section-block {
  overflow: hidden;
}

.section-block:hover {
  transform: none;
}

.section-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4) var(--space-5);
  cursor: pointer;
  background: none;
  color: var(--text-primary);
  border: none;
  transition: background var(--transition);
  gap: var(--space-4);
}

.section-header:hover { background: rgba(255,255,255,0.03); }

.section-left {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  overflow: hidden;
}

.section-chevron {
  flex-shrink: 0;
  color: var(--text-muted);
  transition: rotate var(--transition);
}
.section-chevron.open { rotate: 90deg; }

.section-title {
  font-weight: 600;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.section-right {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-shrink: 0;
}

.section-count {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
}

.section-mini-bar {
  width: 60px;
  height: 4px;
  background: var(--border);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.section-mini-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent), var(--accent-light));
  border-radius: var(--radius-full);
  transition: width 0.4s ease;
}

.lesson-list {
  border-top: 1px solid var(--border);
  padding: var(--space-2) 0;
}

.lesson-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  cursor: pointer;
  transition: all var(--transition);
  border-radius: 0;
  border-left: 2px solid transparent;
}

.lesson-item:hover { background: rgba(255,255,255,0.03); }

.lesson-item.active {
  background: rgba(var(--primary-rgb), 0.05);
  border-left-color: var(--primary);
}

.lesson-checkbox-wrap {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.lesson-item.done .lesson-title {
  color: var(--text-muted);
  text-decoration: line-through;
}

.lesson-info {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  overflow: hidden;
  flex: 1;
}

.lesson-icon {
  color: var(--text-muted);
  flex-shrink: 0;
  display: flex;
}

.lesson-title {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color var(--transition);
}

.lesson-item.active .lesson-title {
  color: var(--primary);
  font-weight: 500;
}

.play-indicator {
  display: flex;
  align-items: center;
  height: 14px;
}

.playing-bars {
  position: relative;
  display: inline-block;
  width: 12px;
  height: 12px;
}
.playing-bars::before, .playing-bars::after {
  content: '';
  position: absolute;
  bottom: 0;
  width: 3px;
  background: var(--primary);
  animation: equalize 1s infinite;
}
.playing-bars::before { left: 2px; height: 100%; animation-delay: 0.1s; }
.playing-bars::after { right: 2px; height: 60%; animation-delay: 0.3s; }

@keyframes equalize {
  0% { height: 30%; }
  50% { height: 100%; }
  100% { height: 30%; }
}

.empty-state {
  padding: var(--space-12);
  text-align: center;
  color: var(--text-muted);
  font-size: 15px;
}

@media (max-width: 640px) {
  .course-hero { flex-direction: column; }
  .hero-actions { align-items: flex-start; flex-direction: row; }
}
</style>
