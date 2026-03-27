/**
 * Auth middleware (named) — protects customer routes
 *
 * Usage in page:
 *   definePageMeta({ middleware: 'auth' })
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()

  // If not loaded yet, try to fetch session
  if (!authStore.isAuthenticated && !authStore.loading) {
    await authStore.fetchMe()
  }

  if (!authStore.isAuthenticated) {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath },
    })
  }
})
