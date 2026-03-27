import { eq, and } from 'drizzle-orm'
import { customerWishlist, products, productDescriptions } from '../../database/schema'
import { z } from 'zod'

const querySchema = z.object({
  languageId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()

  const items = await db
    .select({
      id: customerWishlist.id,
      productId: customerWishlist.productId,
      createdAt: customerWishlist.createdAt,
      productPrice: products.price,
      productImage: products.image,
      productStatus: products.status,
      productName: productDescriptions.name,
      productSlug: productDescriptions.slug,
    })
    .from(customerWishlist)
    .innerJoin(products, eq(products.id, customerWishlist.productId))
    .leftJoin(
      productDescriptions,
      and(
        eq(productDescriptions.productId, customerWishlist.productId),
        query.languageId
          ? eq(productDescriptions.languageId, query.languageId)
          : eq(productDescriptions.languageId, productDescriptions.languageId),
      ),
    )
    .where(
      and(
        eq(customerWishlist.customerId, session.customerId),
        eq(customerWishlist.tenantId, tenant.id),
      ),
    )
    .orderBy(customerWishlist.createdAt)

  return apiSuccess(items)
})
