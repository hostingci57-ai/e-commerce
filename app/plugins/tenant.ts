/**
 * Tenant plugin — resolves tenant from domain on app startup
 * SSR: reads from request host header
 * Client: restores from payload
 */
export default defineNuxtPlugin({
  name: 'tenant-resolve',
  async setup(nuxtApp) {
    if (import.meta.server) {
      try {
        const res = await $fetch<{ success: boolean; data: any }>('/api/tenant/resolve')
        if (res.success && res.data) {
          nuxtApp.payload.tenantData = res.data
        }
      } catch {
        // Tenant could not be resolved — will be handled by middleware
      }
    }
  },
})
