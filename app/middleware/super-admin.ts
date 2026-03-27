/**
 * Super Admin middleware (named) -- protects super-admin-only routes
 *
 * Usage in page:
 *   definePageMeta({ middleware: 'super-admin' })
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()

  // If not loaded yet, try to fetch session
  if (!authStore.isAuthenticated && !authStore.loading) {
    await authStore.fetchMe()
  }

  // Must be an admin first
  if (!authStore.isAdmin) {
    return navigateTo({
      path: '/panel/login',
      query: { redirect: to.fullPath },
    })
  }

  // Must be super admin
  if (!authStore.isSuperAdmin) {
    return navigateTo('/panel')
  }
})
