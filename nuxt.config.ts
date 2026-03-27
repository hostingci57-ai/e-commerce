// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4,
  },

  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    '@nuxt/icon',
  ],

  devServer: {
    host: '0.0.0.0',
    port: 3010,
  },

  css: ['~/assets/css/main.css'],

  plugins: [
    '~/plugins/i18n.ts',
    '~/plugins/tenant.ts',
  ],

  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || '',
    redisUrl: process.env.REDIS_URL || '',
    sessionSecret: process.env.SESSION_SECRET || '',
  },

  nitro: {
    experimental: {
      websocket: true,
    },
  },

  devtools: { enabled: true },

  compatibilityDate: '2025-03-27',
})
