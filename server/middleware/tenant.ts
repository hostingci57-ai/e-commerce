/**
 * Tenant Resolution Middleware
 *
 * Runs on every request to resolve the tenant from the Host header
 * and attach it to event.context for use in API handlers.
 *
 * Skips tenant resolution for:
 * - /_nuxt/* (dev assets)
 * - /__nuxt_error (error page)
 * - /api/tenant/resolve (the resolve endpoint itself)
 */
export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname

  // Skip for internal Nuxt paths
  if (
    path.startsWith('/_nuxt') ||
    path.startsWith('/__nuxt') ||
    path === '/favicon.ico'
  ) {
    return
  }

  // Resolve tenant
  const tenant = await getTenantFromEvent(event)

  // Attach to context (available in all subsequent handlers)
  event.context.tenant = tenant

  // For API routes (except tenant resolve and super admin routes), require valid tenant
  if (path.startsWith('/api/') && !path.startsWith('/api/tenant/resolve')) {
    // Skip tenant check for localisation endpoints (shared data, no tenant needed)
    if (path.startsWith('/api/localisation/')) {
      return
    }

    // Super admin endpoints handle their own tenant logic
    if (path === '/api/tenant' || path.startsWith('/api/tenant/')) {
      return
    }

    // Note: Individual API handlers should check for tenant
    // This middleware just provides the resolved tenant in context
  }
})
