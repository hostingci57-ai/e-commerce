import type { Tenant, TenantDomain } from '~~/shared/types/entities'

interface TenantData {
  tenant: Tenant
  domains: TenantDomain[]
  settings: Record<string, any>
}

export const useTenantStore = defineStore('tenant', () => {
  // ── State ──
  const tenant = ref<Tenant | null>(null)
  const domains = ref<TenantDomain[]>([])
  const settings = ref<Record<string, any>>({})
  const loading = ref(false)

  // ── Computed ──
  const tenantId = computed(() => tenant.value?.id ?? null)
  const tenantName = computed(() => tenant.value?.name ?? '')
  const logo = computed(() => tenant.value?.logo ?? null)

  const primaryDomain = computed(() => {
    const primary = domains.value.find(d => d.isPrimary)
    return primary?.domain ?? null
  })

  const isResolved = computed(() => !!tenant.value)

  // ── Actions ──

  /** Resolve tenant from current domain */
  async function resolve() {
    // First check if payload has tenant data (from SSR plugin)
    const nuxtApp = useNuxtApp()
    if (nuxtApp.payload.tenantData && !tenant.value) {
      const data = nuxtApp.payload.tenantData as TenantData
      tenant.value = data.tenant
      domains.value = data.domains || []
      settings.value = data.settings || {}
      return
    }

    if (tenant.value) return // Already resolved

    loading.value = true
    try {
      const res = await $fetch<{ success: boolean; data: TenantData }>('/api/tenant/resolve')
      if (res.success && res.data) {
        tenant.value = res.data.tenant
        domains.value = res.data.domains || []
        settings.value = res.data.settings || {}
      }
    } catch (err) {
      console.error('[tenant] Failed to resolve:', err)
    } finally {
      loading.value = false
    }
  }

  /** Get a specific setting */
  function getSetting(key: string, defaultValue?: any): any {
    return settings.value[key] ?? defaultValue
  }

  /** Reset tenant state */
  function $reset() {
    tenant.value = null
    domains.value = []
    settings.value = {}
    loading.value = false
  }

  return {
    // State
    tenant,
    domains,
    settings,
    loading,
    // Computed
    tenantId,
    tenantName,
    logo,
    primaryDomain,
    isResolved,
    // Actions
    resolve,
    getSetting,
    $reset,
  }
})
