import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { themes, tenantThemes } from '../../database/schema'

const bodySchema = z.object({
  themeId: z.number().int().positive(),
  customizations: z.object({
    colors: z.object({
      primary: z.string().optional(),
      secondary: z.string().optional(),
      accent: z.string().optional(),
      background: z.string().optional(),
      surface: z.string().optional(),
      text: z.string().optional(),
    }).optional(),
    typography: z.object({
      headingFont: z.string().optional(),
      bodyFont: z.string().optional(),
      fontSize: z.string().optional(),
    }).optional(),
    layout: z.object({
      headerStyle: z.enum(['standard', 'centered', 'minimal', 'mega']).optional(),
      footerStyle: z.enum(['standard', 'minimal', 'columns', 'dark']).optional(),
      productCardStyle: z.enum(['standard', 'overlay', 'minimal', 'bordered']).optional(),
      categoryStyle: z.enum(['grid', 'list', 'sidebar']).optional(),
      homepageLayout: z.enum(['hero', 'slider', 'grid', 'minimal']).optional(),
    }).optional(),
    components: z.object({
      roundedCorners: z.enum(['none', 'sm', 'md', 'lg', 'full']).optional(),
      buttonStyle: z.enum(['solid', 'outline', 'ghost']).optional(),
      cardShadow: z.enum(['none', 'sm', 'md', 'lg']).optional(),
    }).optional(),
    custom_css: z.string().optional(),
  }).optional().nullable(),
  customCss: z.string().optional().nullable(),
})

/**
 * Select a theme for the tenant or update customizations
 */
export default defineEventHandler(async (event) => {
  const { session } = await requireAdmin(event)

  const tenantId = session.tenantId
  if (!tenantId) return apiError('Tenant context required', 400)

  const body = await validateBody(event, bodySchema)

  const db = useDB()

  // Verify the theme exists
  const themeExists = await db
    .select({ id: themes.id })
    .from(themes)
    .where(eq(themes.id, body.themeId))
    .limit(1)

  if (!themeExists[0]) return apiError('Theme not found', 404)

  // Check if tenant already has a theme record
  const existing = await db
    .select({ id: tenantThemes.id })
    .from(tenantThemes)
    .where(eq(tenantThemes.tenantId, tenantId))
    .limit(1)

  if (existing[0]) {
    // Update existing
    await db
      .update(tenantThemes)
      .set({
        themeId: body.themeId,
        customizations: body.customizations ?? null,
        customCss: body.customCss ?? null,
        updatedAt: new Date(),
      })
      .where(eq(tenantThemes.tenantId, tenantId))
  } else {
    // Insert new
    await db
      .insert(tenantThemes)
      .values({
        tenantId,
        themeId: body.themeId,
        customizations: body.customizations ?? null,
        customCss: body.customCss ?? null,
      })
  }

  // Invalidate Redis cache for this tenant's theme
  try {
    const redis = useRedis()
    await redis.del(`tenant:theme:${tenantId}`)
  } catch {
    // Redis unavailable — skip
  }

  return apiSuccess({ message: 'Theme updated successfully' })
})
