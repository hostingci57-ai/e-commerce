/**
 * Custom i18n composable — replaces @nuxtjs/i18n
 *
 * DB-driven: locales + messages fetched from API
 * URL prefix routing via middleware
 * URL-based locale detection (no cookies)
 * SSR compatible
 */

interface I18nLocale {
  id: number
  code: string
  name: string
  nativeName: string | null
  isDefault?: boolean
}

interface I18nState {
  locale: string
  defaultLocale: string
  locales: I18nLocale[]
  messages: Record<string, Record<string, any>>
  initialized: boolean
}

// Module-level reactive state (shared across all composable calls)
const i18nState = reactive<I18nState>({
  locale: 'tr',
  defaultLocale: 'tr',
  locales: [],
  messages: {},
  initialized: false,
})

export function useI18n() {
  const locale = computed({
    get: () => i18nState.locale,
    set: (val: string) => { i18nState.locale = val },
  })

  const locales = computed(() => i18nState.locales)

  const defaultLocale = computed(() => i18nState.defaultLocale)

  /**
   * t() — nested key lookup with parameter interpolation
   * Supports fallback value: t('key', 'Fallback') or t('key', { count: 5 })
   */
  function t(key: string, fallbackOrParams?: string | Record<string, any>, params?: Record<string, any>): string {
    // Access locale.value to create Vue reactive dependency — triggers re-render on locale change
    const currentLocale = locale.value

    let fallback: string | undefined
    let resolvedParams: Record<string, any> | undefined

    if (typeof fallbackOrParams === 'string') {
      fallback = fallbackOrParams
      resolvedParams = params
    } else if (typeof fallbackOrParams === 'object') {
      resolvedParams = fallbackOrParams
    }

    const messages = i18nState.messages[currentLocale]
    if (!messages) return fallback ?? key

    // Nested lookup: "nav.dashboard" -> messages.nav.dashboard
    const parts = key.split('.')
    let value: any = messages
    for (const part of parts) {
      if (value && typeof value === 'object' && part in value) {
        value = value[part]
      } else {
        return fallback ?? key
      }
    }

    if (typeof value !== 'string') return fallback ?? key

    // {count} parameter replacement
    if (resolvedParams) {
      return value.replace(/\{(\w+)\}/g, (_: string, k: string) => String(resolvedParams![k] ?? `{${k}}`))
    }

    return value
  }

  /**
   * Set locale + load messages if needed
   */
  async function setLocale(code: string) {
    if (!i18nState.messages[code] || Object.keys(i18nState.messages[code]).length === 0) {
      await loadMessages(code)
    }
    i18nState.locale = code
  }

  /**
   * localePath: add locale prefix to path
   * Default locale gets no prefix (prefix_except_default strategy)
   */
  function localePath(path: string): string {
    const loc = i18nState.locale
    if (loc === i18nState.defaultLocale) return path
    // Avoid double prefix
    if (path.startsWith(`/${loc}/`) || path === `/${loc}`) return path
    return `/${loc}${path}`
  }

  /**
   * switchLocalePath: convert current route to another locale
   */
  function switchLocalePath(code: string): string {
    const route = useRoute()
    const currentPath = route.path

    // Strip ANY locale prefix from current path (parse from URL, not state)
    let basePath = currentPath
    const firstSegment = currentPath.split('/')[1]
    if (firstSegment && i18nState.locales.some(l => l.code === firstSegment)) {
      basePath = currentPath.slice(firstSegment.length + 1) || '/'
    }

    // Add new locale prefix (default locale = no prefix)
    if (code === i18nState.defaultLocale) return basePath
    return `/${code}${basePath}`
  }

  return {
    t,
    locale,
    locales,
    defaultLocale,
    setLocale,
    localePath,
    switchLocalePath,
  }
}

// ── Backward-compatible composables (drop-in replacements) ──

export function useLocalePath() {
  const { localePath } = useI18n()
  return localePath
}

export function useSwitchLocalePath() {
  const { switchLocalePath } = useI18n()
  return switchLocalePath
}

// ── Internal helpers ──

async function loadMessages(locale: string) {
  try {
    const defaultLocale = i18nState.defaultLocale
    const lang = i18nState.locales.find(l => l.code === locale)
    const params: Record<string, any> = lang ? { languageId: lang.id } : { locale }

    // 1. Default dil henuz yuklenmemisse once onu yukle (fallback)
    if (locale !== defaultLocale && !i18nState.messages[defaultLocale]) {
      const defaultLang = i18nState.locales.find(l => l.code === defaultLocale)
      if (defaultLang) {
        const defaultRes = await $fetch<{ success: boolean; data: Record<string, string> }>('/api/i18n/messages', { params: { languageId: defaultLang.id } })
        if (defaultRes.success && defaultRes.data) {
          i18nState.messages[defaultLocale] = unflattenMessages(defaultRes.data)
        }
      }
    }

    // 2. Istenen dili yukle
    const res = await $fetch<{ success: boolean; data: Record<string, string> }>('/api/i18n/messages', { params })

    if (res.success && res.data) {
      const targetMessages = unflattenMessages(res.data)

      if (locale !== defaultLocale && i18nState.messages[defaultLocale]) {
        // 3. Default + target merge: target ustte, eksikler default'tan
        i18nState.messages[locale] = deepMerge(i18nState.messages[defaultLocale], targetMessages)
      } else {
        i18nState.messages[locale] = targetMessages
      }
    }
  } catch (err) {
    console.warn(`[i18n] Failed to load "${locale}":`, err)
  }
}

/** Deep merge: base'in ustune override yaz, eksik key'ler base'den kalir */
function deepMerge(base: Record<string, any>, override: Record<string, any>): Record<string, any> {
  const result = { ...base }
  for (const [key, value] of Object.entries(override)) {
    if (value && typeof value === 'object' && !Array.isArray(value) && base[key] && typeof base[key] === 'object') {
      result[key] = deepMerge(base[key], value)
    } else {
      result[key] = value
    }
  }
  return result
}

function unflattenMessages(flat: Record<string, string>): Record<string, any> {
  const result: Record<string, any> = {}
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split('.')
    let current = result
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]!] || typeof current[parts[i]!] !== 'object') {
        current[parts[i]!] = {}
      }
      current = current[parts[i]!]
    }
    current[parts[parts.length - 1]!] = value
  }
  return result
}

/**
 * initI18n — called by plugin at app startup
 */
export async function initI18n() {
  // SSR'da her request icin yeniden calismali (module state paylasiliyor)
  if (import.meta.server) {
    i18nState.initialized = false
  }
  if (i18nState.initialized) return

  // 1. Fetch active languages from DB
  try {
    const res = await $fetch<{ success: boolean; data: I18nLocale[] }>('/api/i18n/locales')
    if (res.success && res.data) {
      i18nState.locales = res.data
      const defaultLang = res.data.find((l: any) => l.isDefault) || res.data[0]
      if (defaultLang) {
        i18nState.defaultLocale = defaultLang.code
      }
    }
  } catch {
    // Fallback — keep defaults
  }

  // 2. Determine locale from URL path
  let locale = i18nState.defaultLocale

  try {
    if (import.meta.server) {
      const event = useRequestEvent()
      if (event) {
        const url = getRequestURL(event)
        const firstSegment = url.pathname.split('/')[1]
        if (firstSegment && i18nState.locales.some(l => l.code === firstSegment)) {
          locale = firstSegment
        }
      }
    } else if (import.meta.client) {
      const firstSegment = window.location.pathname.split('/')[1]
      if (firstSegment && i18nState.locales.some(l => l.code === firstSegment)) {
        locale = firstSegment
      }
    }
  } catch {
    // No request context
  }

  // 3. Load messages for determined locale
  await loadMessages(locale)
  i18nState.locale = locale
  i18nState.initialized = true
}

/**
 * Get raw i18n state (for plugin provide)
 */
export function getI18nState() {
  return i18nState
}
