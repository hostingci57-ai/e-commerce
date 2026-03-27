import { eq } from 'drizzle-orm'
import {
  tenants,
  tenantDomains,
  tenantSettings,
  tenantLanguages,
  tenantCurrencies,
  languages,
  currencies,
  tenantThemes,
  themes,
} from '../../database/schema'
import type { ThemeConfig } from '../../database/schema/theme'

export default defineEventHandler(async (event) => {
  const tenantInfo = await getTenantFromEvent(event)

  if (!tenantInfo) return apiError('Tenant not found', 404)
  if (!tenantInfo.status) return apiError('Store is currently unavailable', 503)

  const db = useDB()

  // Fetch full tenant record for extra fields (email, logo, favicon)
  const fullTenantResult = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, tenantInfo.id))
    .limit(1)

  const tenant = fullTenantResult[0]
  if (!tenant) return apiError('Tenant not found', 404)

  // Fetch all tenant-related data in parallel
  const [domainsData, settingsData, languagesData, currenciesData, themeData] = await Promise.all([
    // Domains
    db.select().from(tenantDomains).where(eq(tenantDomains.tenantId, tenant.id)),

    // Settings
    db.select().from(tenantSettings).where(eq(tenantSettings.tenantId, tenant.id)),

    // Languages (join with languages table)
    db
      .select({
        languageId: tenantLanguages.languageId,
        isDefault: tenantLanguages.isDefault,
        name: languages.name,
        code: languages.code,
        nativeName: languages.nativeName,
        locale: languages.locale,
        image: languages.image,
        sortOrder: languages.sortOrder,
        status: languages.status,
      })
      .from(tenantLanguages)
      .innerJoin(languages, eq(tenantLanguages.languageId, languages.id))
      .where(eq(tenantLanguages.tenantId, tenant.id)),

    // Currencies (join with currencies table)
    db
      .select({
        currencyId: tenantCurrencies.currencyId,
        isDefault: tenantCurrencies.isDefault,
        title: currencies.title,
        code: currencies.code,
        symbolLeft: currencies.symbolLeft,
        symbolRight: currencies.symbolRight,
        decimalPlace: currencies.decimalPlace,
        value: currencies.value,
        status: currencies.status,
      })
      .from(tenantCurrencies)
      .innerJoin(currencies, eq(tenantCurrencies.currencyId, currencies.id))
      .where(eq(tenantCurrencies.tenantId, tenant.id)),

    // Theme (tenant_themes + themes join)
    db
      .select({
        tenantThemeId: tenantThemes.id,
        themeId: tenantThemes.themeId,
        customizations: tenantThemes.customizations,
        customCss: tenantThemes.customCss,
        themeSlug: themes.slug,
        themeName: themes.name,
        themeVersion: themes.version,
        themeConfig: themes.config,
      })
      .from(tenantThemes)
      .innerJoin(themes, eq(tenantThemes.themeId, themes.id))
      .where(eq(tenantThemes.tenantId, tenant.id))
      .limit(1),
  ])

  // Convert settings array to key-value object
  const settingsObj: Record<string, any> = {}
  for (const s of settingsData) {
    settingsObj[s.key] = s.value
  }

  // Build theme info with merged config
  let themeInfo: any = null
  if (themeData[0]) {
    const row = themeData[0]
    const baseConfig = row.themeConfig as ThemeConfig
    const customizations = (row.customizations ?? {}) as Partial<ThemeConfig>
    const mergedConfig = deepMergeThemeConfig(baseConfig, customizations)

    if (row.customCss) {
      mergedConfig.custom_css = (mergedConfig.custom_css || '') + '\n' + row.customCss
    }

    themeInfo = {
      themeId: row.themeId,
      slug: row.themeSlug,
      name: row.themeName,
      version: row.themeVersion,
      config: mergedConfig,
    }
  } else {
    // Fallback to default theme
    const defaultTheme = await db
      .select()
      .from(themes)
      .where(eq(themes.isDefault, true))
      .limit(1)

    if (defaultTheme[0]) {
      themeInfo = {
        themeId: defaultTheme[0].id,
        slug: defaultTheme[0].slug,
        name: defaultTheme[0].name,
        version: defaultTheme[0].version,
        config: defaultTheme[0].config as ThemeConfig,
      }
    }
  }

  return apiSuccess({
    tenant: {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      email: tenant.email,
      logo: tenant.logo ?? null,
      favicon: tenant.favicon ?? null,
      status: tenant.status,
      plan: tenant.plan,
    },
    domains: domainsData,
    settings: settingsObj,
    languages: languagesData,
    currencies: currenciesData,
    theme: themeInfo,
  })
})

/**
 * Deep merge theme config: base values + overrides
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
