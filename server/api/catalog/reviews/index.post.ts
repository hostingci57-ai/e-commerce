import { z } from 'zod'
import { eq, and } from 'drizzle-orm'
import { reviews, products } from '../../../database/schema'

const createReviewSchema = z.object({
  productId: z.number().int().positive(),
  author: z.string().min(1).max(100),
  text: z.string().min(1),
  rating: z.number().int().min(1).max(5),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createReviewSchema)

  const db = useDB()

  // Verify product exists for this tenant
  const product = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, body.productId), eq(products.tenantId, tenant.id)))
    .limit(1)

  if (!product[0]) return apiError('Product not found', 404)

  // Get customer ID from session if authenticated
  const session = await getSession(event)
  const customerId = session?.customerId ?? null

  const [review] = await db
    .insert(reviews)
    .values({
      tenantId: tenant.id,
      productId: body.productId,
      customerId,
      author: body.author,
      text: body.text,
      rating: body.rating,
      status: false, // Pending moderation
    })
    .returning()

  return apiSuccess(review, 'Review submitted for moderation')
})
