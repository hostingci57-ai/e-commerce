/**
 * Global tenant middleware — ensures tenant is resolved on every page load
 *
 * Runs after tenant plugin (which loads from SSR payload).
 * If tenant store is still empty, triggers resolve().
 */
export default defineNuxtRouteMiddleware(async () => {
  const tenantStore = useTenantStore()

  if (!tenantStore.isResolved) {
    await tenantStore.resolve()
  }
})
