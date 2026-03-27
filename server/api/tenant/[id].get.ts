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

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)

  const db = useDB()

  const result = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!result[0]) return apiError('Tenant not found', 404)

  const [domainsData, settingsData, languagesData, currenciesData, themeData] = await Promise.all([
    // Domains
    db.select().from(tenantDomains).where(eq(tenantDomains.tenantId, id)),

    // Settings
    db.select().from(tenantSettings).where(eq(tenantSettings.tenantId, id)),

    // Languages (join)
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
      .where(eq(tenantLanguages.tenantId, id)),

    // Currencies (join)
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
      .where(eq(tenantCurrencies.tenantId, id)),

    // Theme (join)
    db
      .select({
        themeId: tenantThemes.themeId,
        customizations: tenantThemes.customizations,
        customCss: tenantThemes.customCss,
        slug: themes.slug,
        name: themes.name,
        version: themes.version,
        config: themes.config,
      })
      .from(tenantThemes)
      .innerJoin(themes, eq(tenantThemes.themeId, themes.id))
      .where(eq(tenantThemes.tenantId, id))
      .limit(1),
  ])

  return apiSuccess({
    ...result[0],
    domains: domainsData,
    settings: settingsData,
    languages: languagesData,
    currencies: currenciesData,
    theme: themeData[0] ?? null,
  })
})
