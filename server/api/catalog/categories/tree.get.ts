import { eq, and, sql, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { categories, categoryDescriptions } from '../../../database/schema'

const querySchema = z.object({
  languageId: z.coerce.number().int().positive().optional(),
  status: z.enum(['true', 'false']).optional(),
})

interface CategoryNode {
  id: number
  parentId: number | null
  image: string | null
  sortOrder: number | null
  status: boolean | null
  name: string | null
  slug: string | null
  children: CategoryNode[]
}

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()

  const conditions = [eq(categories.tenantId, tenant.id)]
  if (query.status !== undefined) {
    conditions.push(eq(categories.status, query.status === 'true'))
  }

  // Fetch all categories with descriptions
  const allCategories = await db
    .select({
      id: categories.id,
      parentId: categories.parentId,
      image: categories.image,
      sortOrder: categories.sortOrder,
      status: categories.status,
      name: categoryDescriptions.name,
      slug: categoryDescriptions.slug,
    })
    .from(categories)
    .leftJoin(
      categoryDescriptions,
      and(
        eq(categoryDescriptions.categoryId, categories.id),
        query.languageId
          ? eq(categoryDescriptions.languageId, query.languageId)
          : sql`TRUE`,
      ),
    )
    .where(and(...conditions))
    .orderBy(categories.sortOrder)

  // Build tree
  const nodeMap = new Map<number, CategoryNode>()
  const roots: CategoryNode[] = []

  for (const cat of allCategories) {
    const node: CategoryNode = {
      id: cat.id,
      parentId: cat.parentId,
      image: cat.image,
      sortOrder: cat.sortOrder,
      status: cat.status,
      name: cat.name,
      slug: cat.slug,
      children: [],
    }
    nodeMap.set(cat.id, node)
  }

  for (const node of nodeMap.values()) {
    if (node.parentId && nodeMap.has(node.parentId)) {
      nodeMap.get(node.parentId)!.children.push(node)
    } else {
      roots.push(node)
    }
  }

  return apiSuccess(roots)
})
