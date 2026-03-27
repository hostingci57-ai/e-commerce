import type { Tenant, TenantDomain, ThemeConfig, Language, Currency } from '~~/shared/types/entities'

interface ActiveThemeInfo {
  themeId: number
  slug: string
  name: string
  version: string
  config: ThemeConfig
}

interface TenantLanguageInfo {
  languageId: number
  isDefault: boolean | null
  name: string
  code: string
  nativeName: string | null
  locale: string | null
  image: string | null
  sortOrder: number | null
  status: boolean | null
}

interface TenantCurrencyInfo {
  currencyId: number
  isDefault: boolean | null
  title: string
  code: string
  symbolLeft: string | null
  symbolRight: string | null
  decimalPlace: number | null
  value: string | null
  status: boolean | null
}

interface TenantData {
  tenant: Tenant
  domains: TenantDomain[]
  settings: Record<string, any>
  languages: TenantLanguageInfo[]
  currencies: TenantCurrencyInfo[]
  theme?: ActiveThemeInfo | null
}

export const useTenantStore = defineStore('tenant', () => {
  // ── State ──
  const tenant = ref<Tenant | null>(null)
  const domains = ref<TenantDomain[]>([])
  const settings = ref<Record<string, any>>({})
  const activeTheme = ref<ActiveThemeInfo | null>(null)
  const languages = ref<TenantLanguageInfo[]>([])
  const currencies = ref<TenantCurrencyInfo[]>([])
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

  /** Active languages for the tenant */
  const getLanguages = computed(() => languages.value)

  /** Default language for the tenant */
  const defaultLanguage = computed(() => {
    return languages.value.find(l => l.isDefault) ?? languages.value[0] ?? null
  })

  /** Active currencies for the tenant */
  const getCurrencies = computed(() => currencies.value)

  /** Default currency for the tenant */
  const defaultCurrency = computed(() => {
    return currencies.value.find(c => c.isDefault) ?? currencies.value[0] ?? null
  })

  /** Active theme config (merged) */
  const getThemeConfig = computed(() => activeTheme.value?.config ?? null)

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
      languages.value = data.languages || []
      currencies.value = data.currencies || []
      activeTheme.value = data.theme ?? null
      return
    }

    if (tenant.value) return // Already resolved

    loading.value = true
    try {
      const tenantRes = await $fetch<{ success: boolean; data: TenantData }>('/api/tenant/resolve')

      if (tenantRes.success && tenantRes.data) {
        tenant.value = tenantRes.data.tenant
        domains.value = tenantRes.data.domains || []
        settings.value = tenantRes.data.settings || {}
        languages.value = tenantRes.data.languages || []
        currencies.value = tenantRes.data.currencies || []
        activeTheme.value = tenantRes.data.theme ?? null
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

  /** Set active theme (used by admin panel after theme change) */
  function setActiveTheme(theme: ActiveThemeInfo | null) {
    activeTheme.value = theme
  }

  /** Reset tenant state */
  function $reset() {
    tenant.value = null
    domains.value = []
    settings.value = {}
    languages.value = []
    currencies.value = []
    activeTheme.value = null
    loading.value = false
  }

  return {
    // State
    tenant,
    domains,
    settings,
    activeTheme,
    languages,
    currencies,
    loading,
    // Computed
    tenantId,
    tenantName,
    logo,
    primaryDomain,
    isResolved,
    getLanguages,
    defaultLanguage,
    getCurrencies,
    defaultCurrency,
    getThemeConfig,
    // Actions
    resolve,
    getSetting,
    setActiveTheme,
    $reset,
  }
})
