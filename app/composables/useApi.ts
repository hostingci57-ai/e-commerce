import type { ApiResponse } from '~~/shared/types/api'
import type { UseFetchOptions } from 'nuxt/app'

/**
 * useApi — typed $fetch wrapper with tenant header + error handling
 *
 * Usage:
 *   const { data, error, pending } = await useApi<Product[]>('/api/products')
 *   const { data } = await useApi<Product>('/api/products/1', { method: 'GET' })
 */
export function useApi<T = any>(
  url: string | Ref<string> | (() => string),
  options?: UseFetchOptions<ApiResponse<T>>,
) {
  const tenantStore = useTenantStore()

  return useFetch<ApiResponse<T>>(url, {
    ...options,
    headers: {
      ...((options?.headers as Record<string, string>) || {}),
      ...(tenantStore.tenantId ? { 'X-Tenant-Id': String(tenantStore.tenantId) } : {}),
    },
    onResponseError({ response }) {
      const status = response.status
      const message = response._data?.message || 'An error occurred'

      if (status === 401) {
        // Session expired — redirect to login
        const route = useRoute()
        if (route.path.startsWith('/panel')) {
          navigateTo('/panel/login')
        } else {
          navigateTo('/login')
        }
      }

      if (status === 403) {
        console.warn('[api] Forbidden:', message)
      }

      if (status >= 500) {
        console.error('[api] Server error:', message)
      }
    },
  })
}

/**
 * apiFetch — direct $fetch wrapper (not composable, for use in stores/actions)
 *
 * Usage:
 *   const res = await apiFetch<Product[]>('/api/products')
 *   const res = await apiFetch<Product>('/api/products', { method: 'POST', body: { ... } })
 */
export async function apiFetch<T = any>(
  url: string,
  options?: Parameters<typeof $fetch>[1],
): Promise<ApiResponse<T>> {
  const tenantStore = useTenantStore()

  return $fetch<ApiResponse<T>>(url, {
    ...options,
    headers: {
      ...((options?.headers as Record<string, string>) || {}),
      ...(tenantStore.tenantId ? { 'X-Tenant-Id': String(tenantStore.tenantId) } : {}),
    },
  })
}
