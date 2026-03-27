import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { customerWishlist, products } from '../../database/schema'

const addWishlistSchema = z.object({
  productId: z.number().int().positive(),
})

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, addWishlistSchema)

  const db = useDB()

  // Verify product exists for this tenant
  const product = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, body.productId), eq(products.tenantId, tenant.id)))
    .limit(1)

  if (!product[0]) return apiError('Product not found', 404)

  // Check if already in wishlist
  const existing = await db
    .select({ id: customerWishlist.id })
    .from(customerWishlist)
    .where(
      and(
        eq(customerWishlist.customerId, session.customerId),
        eq(customerWishlist.productId, body.productId),
      ),
    )
    .limit(1)

  if (existing[0]) {
    return apiError('Product already in wishlist', 409)
  }

  const [item] = await db
    .insert(customerWishlist)
    .values({
      customerId: session.customerId,
      productId: body.productId,
      tenantId: tenant.id,
    })
    .returning()

  return apiSuccess(item, 'Product added to wishlist')
})
