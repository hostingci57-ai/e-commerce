/**
 * Admin middleware (named) — protects admin panel routes
 *
 * Usage in page:
 *   definePageMeta({ middleware: 'admin' })
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()

  // If not loaded yet, try to fetch session
  if (!authStore.isAuthenticated && !authStore.loading) {
    await authStore.fetchMe()
  }

  if (!authStore.isAdmin) {
    return navigateTo({
      path: '/panel/login',
      query: { redirect: to.fullPath },
    })
  }
})
