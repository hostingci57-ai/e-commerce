import { z } from 'zod'
import { categories, categoryDescriptions, categoryPaths } from '../../../database/schema'

const descriptionSchema = z.object({
  languageId: z.number().int().positive(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  metaTitle: z.string().max(255).optional(),
  metaDescription: z.string().optional(),
  metaKeyword: z.string().max(255).optional(),
  slug: z.string().max(255).optional(),
})

const createCategorySchema = z.object({
  parentId: z.number().int().positive().nullable().default(null),
  image: z.string().max(500).optional(),
  sortOrder: z.number().int().default(0),
  status: z.boolean().default(true),
  descriptions: z.array(descriptionSchema).min(1),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createCategorySchema)

  const db = useDB()

  // Create category
  const [category] = await db
    .insert(categories)
    .values({
      tenantId: tenant.id,
      parentId: body.parentId,
      image: body.image ?? null,
      sortOrder: body.sortOrder,
      status: body.status,
    })
    .returning()

  // Insert descriptions
  await db.insert(categoryDescriptions).values(
    body.descriptions.map((d) => ({
      categoryId: category.id,
      languageId: d.languageId,
      name: d.name,
      description: d.description ?? null,
      metaTitle: d.metaTitle ?? null,
      metaDescription: d.metaDescription ?? null,
      metaKeyword: d.metaKeyword ?? null,
      slug: d.slug ?? null,
    })),
  )

  // Build category paths (closure table)
  // Self-reference
  const pathValues: { categoryId: number; pathId: number; level: number }[] = [
    { categoryId: category.id, pathId: category.id, level: 0 },
  ]

  // Copy parent paths and add one level
  if (body.parentId) {
    const parentPaths = await db
      .select()
      .from(categoryPaths)
      .where(eq(categoryPaths.categoryId, body.parentId))

    for (const pp of parentPaths) {
      pathValues.push({
        categoryId: category.id,
        pathId: pp.pathId,
        level: pp.level + 1,
      })
    }
  }

  await db.insert(categoryPaths).values(pathValues)

  return apiSuccess(category, 'Category created successfully')
})
