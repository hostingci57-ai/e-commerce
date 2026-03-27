import type { ThemeConfig, ThemeLayoutConfig, ThemeComponentsConfig } from '~~/shared/types/entities'

interface ActiveThemeData {
  themeId: number
  slug: string
  name: string
  version: string
  config: ThemeConfig
}

/**
 * useTheme — composable to access and manage the active theme
 *
 * Usage:
 *   const { themeConfig, headerStyle, footerStyle, productCardStyle, applyTheme } = useTheme()
 */
export function useTheme() {
  const tenantStore = useTenantStore()

  // ── Theme Config (merged: base + tenant overrides) ──
  const themeConfig = computed<ThemeConfig | null>(() => {
    return tenantStore.activeTheme?.config ?? null
  })

  // ── Layout shortcuts ──
  const headerStyle = computed<ThemeLayoutConfig['headerStyle']>(() => {
    return themeConfig.value?.layout.headerStyle ?? 'standard'
  })

  const footerStyle = computed<ThemeLayoutConfig['footerStyle']>(() => {
    return themeConfig.value?.layout.footerStyle ?? 'standard'
  })

  const productCardStyle = computed<ThemeLayoutConfig['productCardStyle']>(() => {
    return themeConfig.value?.layout.productCardStyle ?? 'standard'
  })

  const categoryStyle = computed<ThemeLayoutConfig['categoryStyle']>(() => {
    return themeConfig.value?.layout.categoryStyle ?? 'grid'
  })

  const homepageLayout = computed<ThemeLayoutConfig['homepageLayout']>(() => {
    return themeConfig.value?.layout.homepageLayout ?? 'hero'
  })

  // ── Component style shortcuts ──
  const roundedCorners = computed<ThemeComponentsConfig['roundedCorners']>(() => {
    return themeConfig.value?.components.roundedCorners ?? 'md'
  })

  const buttonStyle = computed<ThemeComponentsConfig['buttonStyle']>(() => {
    return themeConfig.value?.components.buttonStyle ?? 'solid'
  })

  const cardShadow = computed<ThemeComponentsConfig['cardShadow']>(() => {
    return themeConfig.value?.components.cardShadow ?? 'sm'
  })

  // ── Theme slug ──
  const themeSlug = computed(() => tenantStore.activeTheme?.slug ?? 'default')
  const themeName = computed(() => tenantStore.activeTheme?.name ?? 'Default')

  // ── CSS Variables ──
  const cssVariables = computed<Record<string, string>>(() => {
    const config = themeConfig.value
    if (!config) return {}

    const roundedMap: Record<string, string> = {
      none: '0px',
      sm: '0.25rem',
      md: '0.5rem',
      lg: '0.75rem',
      full: '9999px',
    }

    const shadowMap: Record<string, string> = {
      none: 'none',
      sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
      lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    }

    return {
      '--theme-primary': config.colors.primary,
      '--theme-secondary': config.colors.secondary,
      '--theme-accent': config.colors.accent,
      '--theme-background': config.colors.background,
      '--theme-surface': config.colors.surface,
      '--theme-text': config.colors.text,
      '--theme-heading-font': config.typography.headingFont,
      '--theme-body-font': config.typography.bodyFont,
      '--theme-font-size': config.typography.fontSize,
      '--theme-rounded': roundedMap[config.components.roundedCorners] || '0.5rem',
      '--theme-shadow': shadowMap[config.components.cardShadow] || 'none',
    }
  })

  /**
   * Apply theme CSS variables to the document root element.
   * Should be called on client-side after theme data is loaded.
   */
  function applyTheme() {
    if (!import.meta.client) return

    const vars = cssVariables.value
    const root = document.documentElement

    for (const [key, value] of Object.entries(vars)) {
      root.style.setProperty(key, value)
    }

    // Apply custom CSS
    const customCss = themeConfig.value?.custom_css
    let styleEl = document.getElementById('theme-custom-css') as HTMLStyleElement | null

    if (customCss) {
      if (!styleEl) {
        styleEl = document.createElement('style')
        styleEl.id = 'theme-custom-css'
        document.head.appendChild(styleEl)
      }
      styleEl.textContent = customCss
    } else if (styleEl) {
      styleEl.remove()
    }
  }

  /**
   * Remove theme CSS variables and custom CSS from document.
   */
  function clearTheme() {
    if (!import.meta.client) return

    const root = document.documentElement
    const vars = cssVariables.value
    for (const key of Object.keys(vars)) {
      root.style.removeProperty(key)
    }

    const styleEl = document.getElementById('theme-custom-css')
    if (styleEl) styleEl.remove()
  }

  return {
    // Config
    themeConfig,
    cssVariables,

    // Layout
    headerStyle,
    footerStyle,
    productCardStyle,
    categoryStyle,
    homepageLayout,

    // Components
    roundedCorners,
    buttonStyle,
    cardShadow,

    // Meta
    themeSlug,
    themeName,

    // Actions
    applyTheme,
    clearTheme,
  }
}
