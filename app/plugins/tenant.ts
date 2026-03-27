/**
 * Tenant plugin — resolves tenant from domain on app startup
 * SSR: reads from request host header, writes full data to payload
 * Client: restores from payload (languages, currencies, theme included)
 */
export default defineNuxtPlugin({
  name: 'tenant-resolve',
  async setup(nuxtApp) {
    if (import.meta.server) {
      try {
        const tenantRes = await $fetch<{ success: boolean; data: any }>('/api/tenant/resolve')

        if (tenantRes.success && tenantRes.data) {
          // The resolve endpoint now returns everything:
          // tenant, domains, settings, languages, currencies, theme
          nuxtApp.payload.tenantData = {
            tenant: tenantRes.data.tenant,
            domains: tenantRes.data.domains || [],
            settings: tenantRes.data.settings || {},
            languages: tenantRes.data.languages || [],
            currencies: tenantRes.data.currencies || [],
            theme: tenantRes.data.theme ?? null,
          }
        }
      } catch {
        // Tenant could not be resolved — will be handled by middleware
      }
    }
  },
})
