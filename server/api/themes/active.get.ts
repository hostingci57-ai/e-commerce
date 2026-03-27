import { eq } from 'drizzle-orm'
import { themes, tenantThemes } from '../../database/schema'
import type { ThemeConfig } from '../../database/schema/theme'

/**
 * Public endpoint — returns the active theme for the current tenant.
 * Used by the storefront to load theme config on page load.
 * Falls back to the default theme if the tenant has no theme selected.
 */
export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const db = useDB()

  // 1. Check if tenant has a theme selected
  const tenantThemeResult = await db
    .select({
      tenantThemeId: tenantThemes.id,
      themeId: tenantThemes.themeId,
      customizations: tenantThemes.customizations,
      customCss: tenantThemes.customCss,
      themeSlug: themes.slug,
      themeName: themes.name,
      themeConfig: themes.config,
      themeVersion: themes.version,
    })
    .from(tenantThemes)
    .innerJoin(themes, eq(tenantThemes.themeId, themes.id))
    .where(eq(tenantThemes.tenantId, tenant.id))
    .limit(1)

  if (tenantThemeResult[0]) {
    const row = tenantThemeResult[0]
    const baseConfig = row.themeConfig as ThemeConfig
    const customizations = (row.customizations ?? {}) as Partial<ThemeConfig>

    // Deep merge: base config + tenant overrides
    const mergedConfig = deepMergeThemeConfig(baseConfig, customizations)

    // Append tenant custom CSS
    if (row.customCss) {
      mergedConfig.custom_css = (mergedConfig.custom_css || '') + '\n' + row.customCss
    }

    return apiSuccess({
      themeId: row.themeId,
      slug: row.themeSlug,
      name: row.themeName,
      version: row.themeVersion,
      config: mergedConfig,
    })
  }

  // 2. Fallback to default theme
  const defaultTheme = await db
    .select()
    .from(themes)
    .where(eq(themes.isDefault, true))
    .limit(1)

  if (defaultTheme[0]) {
    return apiSuccess({
      themeId: defaultTheme[0].id,
      slug: defaultTheme[0].slug,
      name: defaultTheme[0].name,
      version: defaultTheme[0].version,
      config: defaultTheme[0].config as ThemeConfig,
    })
  }

  // 3. No theme at all — return null
  return apiSuccess(null)
})

/**
 * Deep merge theme config: base values + overrides (only non-undefined keys)
 */
function deepMergeThemeConfig(base: ThemeConfig, overrides: Partial<ThemeConfig>): ThemeConfig {
  const result = { ...base }

  if (overrides.colors) {
    result.colors = { ...base.colors, ...overrides.colors }
  }
  if (overrides.typography) {
    result.typography = { ...base.typography, ...overrides.typography }
  }
  if (overrides.layout) {
    result.layout = { ...base.layout, ...overrides.layout }
  }
  if (overrides.components) {
    result.components = { ...base.components, ...overrides.components }
  }
  if (overrides.custom_css !== undefined) {
    result.custom_css = overrides.custom_css
  }

  return result
}
