// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: false,
  devtools: { enabled: true },

  modules: ['@pinia/nuxt'],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Local LMS',
      meta: [
        { name: 'description', content: 'Your personal Learning Management System for courses and books' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap' }
      ]
    }
  },

  runtimeConfig: {
    coursesPath: process.env.NUXT_COURSES_PATH || './Courses',
    booksPath: process.env.NUXT_BOOKS_PATH || './Books',
  },

  nitro: {
    experimental: {
      wasm: false
    }
  },

  compatibilityDate: '2025-01-01'
})
