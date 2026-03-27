import type { RouterConfig } from '@nuxt/schema'

/**
 * Custom router options — duplicate all routes with /:locale prefix
 * so that /en/panel/languages and /panel/languages both work.
 */
export default <RouterConfig>{
  routes: (_routes) => {
    const localeRoutes = _routes.flatMap((route) => {
      // Original route stays
      const original = { ...route }

      // Create locale-prefixed version: /panel -> /:locale/panel
      const localeRoute = {
        ...route,
        path: `/:locale${route.path === '/' ? '' : route.path}`,
        name: route.name ? `locale-${String(route.name)}` : undefined,
      }

      return [original, localeRoute]
    })

    return localeRoutes
  },
}
