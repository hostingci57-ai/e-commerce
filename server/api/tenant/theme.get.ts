import { eq } from 'drizzle-orm'
import { themes, tenantThemes } from '../../database/schema'

/**
 * Get current tenant's theme + customization details (admin panel)
 */
export default defineEventHandler(async (event) => {
  const { session } = await requireAdmin(event)

  const tenantId = session.tenantId
  if (!tenantId) return apiError('Tenant context required', 400)

  const db = useDB()

  const result = await db
    .select({
      id: tenantThemes.id,
      tenantId: tenantThemes.tenantId,
      themeId: tenantThemes.themeId,
      customizations: tenantThemes.customizations,
      customCss: tenantThemes.customCss,
      createdAt: tenantThemes.createdAt,
      updatedAt: tenantThemes.updatedAt,
      theme: {
        id: themes.id,
        slug: themes.slug,
        name: themes.name,
        description: themes.description,
        version: themes.version,
        previewImage: themes.previewImage,
        config: themes.config,
      },
    })
    .from(tenantThemes)
    .innerJoin(themes, eq(tenantThemes.themeId, themes.id))
    .where(eq(tenantThemes.tenantId, tenantId))
    .limit(1)

  if (!result[0]) {
    // No theme selected yet — return null with available default
    const defaultTheme = await db
      .select()
      .from(themes)
      .where(eq(themes.isDefault, true))
      .limit(1)

    return apiSuccess({
      tenantTheme: null,
      activeTheme: defaultTheme[0] ?? null,
    })
  }

  return apiSuccess({
    tenantTheme: {
      id: result[0].id,
      tenantId: result[0].tenantId,
      themeId: result[0].themeId,
      customizations: result[0].customizations,
      customCss: result[0].customCss,
      createdAt: result[0].createdAt,
      updatedAt: result[0].updatedAt,
    },
    activeTheme: result[0].theme,
  })
})
