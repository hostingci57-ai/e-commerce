/**
 * Custom i18n plugin
 * SSR: fetches locales + messages from DB, serializes to payload
 * Client: restores from payload (no extra API call)
 */
export default defineNuxtPlugin({
  name: 'custom-i18n',
  async setup(nuxtApp) {
    const state = getI18nState()

    if (import.meta.server) {
      // SSR: fetch from DB
      await initI18n()

      // Serialize to payload for client hydration
      nuxtApp.payload.i18nData = {
        locale: state.locale,
        defaultLocale: state.defaultLocale,
        locales: state.locales,
        messages: state.messages,
      }
    }

    if (import.meta.client) {
      // Client: restore from SSR payload
      const payload = nuxtApp.payload.i18nData
      if (payload) {
        state.locales = payload.locales
        state.defaultLocale = payload.defaultLocale
        state.locale = payload.locale
        state.messages = payload.messages
        state.initialized = true
      } else {
        // No payload (SPA navigation) — fetch from API
        await initI18n()
      }
    }

    const i18n = useI18n()
    nuxtApp.provide('t', i18n.t)
    nuxtApp.provide('i18n', i18n)
    // Provide reactive locale — forces template re-render on locale change
    nuxtApp.provide('locale', i18n.locale)
  },
})
