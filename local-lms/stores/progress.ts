import { defineStore } from 'pinia'
import type { LastAccessed } from '~/types'

export const useProgressStore = defineStore('progress', {
  state: () => ({
    // courseId -> Set of lessonKeys
    completedLessons: {} as Record<string, string[]>,
    // bookId -> boolean
    completedBooks: {} as Record<string, boolean>,
    // Recent activity, newest first
    lastAccessed: [] as LastAccessed[],
  }),

  getters: {
    getCompletedLessons: (state) => (courseId: string): Set<string> => {
      return new Set(state.completedLessons[courseId] ?? [])
    },

    getCourseProgress: (state) => (courseId: string, totalLessons: number): number => {
      if (totalLessons === 0) return 0
      const completed = (state.completedLessons[courseId] ?? []).length
      return Math.round((completed / totalLessons) * 100)
    },

    isBookCompleted: (state) => (bookId: string): boolean => {
      return state.completedBooks[bookId] ?? false
    },

    recentItems: (state): LastAccessed[] => {
      return state.lastAccessed.slice(0, 6)
    },

    totalCompletedCourses: (state): number => {
      // Handled externally since we need totalLessons per course
      return 0
    },

    inProgressCourseIds: (state): string[] => {
      return Object.entries(state.completedLessons)
        .filter(([_, lessons]) => lessons.length > 0)
        .map(([id]) => id)
    },

    completedBookIds: (state): string[] => {
      return Object.entries(state.completedBooks)
        .filter(([_, v]) => v)
        .map(([id]) => id)
    },
  },

  actions: {
    toggleLesson(courseId: string, lessonKey: string): void {
      if (!this.completedLessons[courseId]) {
        this.completedLessons[courseId] = []
      }
      const idx = this.completedLessons[courseId].indexOf(lessonKey)
      if (idx === -1) {
        this.completedLessons[courseId].push(lessonKey)
      } else {
        this.completedLessons[courseId].splice(idx, 1)
      }
    },

    markAllLessons(courseId: string, lessonKeys: string[]): void {
      this.completedLessons[courseId] = [...lessonKeys]
    },

    clearCourseProgress(courseId: string): void {
      this.completedLessons[courseId] = []
    },

    toggleBook(bookId: string): void {
      this.completedBooks[bookId] = !this.completedBooks[bookId]
    },

    recordAccess(item: Omit<LastAccessed, 'timestamp'>): void {
      // Remove existing entry for this item
      this.lastAccessed = this.lastAccessed.filter(
        a => !(a.type === item.type && a.id === item.id)
      )
      // Prepend
      this.lastAccessed.unshift({ ...item, timestamp: Date.now() })
      // Keep max 20
      if (this.lastAccessed.length > 20) {
        this.lastAccessed = this.lastAccessed.slice(0, 20)
      }
    },
  },

  persist: true,
})
