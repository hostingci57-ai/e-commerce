import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { coupons, couponCategories, couponProducts } from '../../../database/schema'

const createCouponSchema = z.object({
  name: z.string().min(1).max(255),
  code: z.string().min(1).max(50),
  type: z.enum(['P', 'F']), // P=percentage, F=fixed
  discount: z.coerce.number().min(0),
  total: z.coerce.number().min(0).default(0), // Minimum order amount
  usesTotal: z.number().int().min(0).default(0),
  usesCustomer: z.number().int().min(0).default(0),
  status: z.boolean().default(true),
  dateStart: z.string().optional(),
  dateEnd: z.string().optional(),
  categoryIds: z.array(z.number().int().positive()).optional(),
  productIds: z.array(z.number().int().positive()).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createCouponSchema)

  const db = useDB()

  // Check code uniqueness for tenant
  const existing = await db
    .select({ id: coupons.id })
    .from(coupons)
    .where(and(eq(coupons.tenantId, tenant.id), eq(coupons.code, body.code)))
    .limit(1)

  if (existing[0]) return apiError('Coupon code already exists', 409)

  const [coupon] = await db
    .insert(coupons)
    .values({
      tenantId: tenant.id,
      name: body.name,
      code: body.code,
      type: body.type,
      discount: String(body.discount),
      total: String(body.total),
      usesTotal: body.usesTotal,
      usesCustomer: body.usesCustomer,
      status: body.status,
      dateStart: body.dateStart ?? null,
      dateEnd: body.dateEnd ?? null,
    })
    .returning()

  // Insert category relations
  if (body.categoryIds && body.categoryIds.length > 0) {
    await db.insert(couponCategories).values(
      body.categoryIds.map((catId) => ({
        couponId: coupon.id,
        categoryId: catId,
      })),
    )
  }

  // Insert product relations
  if (body.productIds && body.productIds.length > 0) {
    await db.insert(couponProducts).values(
      body.productIds.map((prodId) => ({
        couponId: coupon.id,
        productId: prodId,
      })),
    )
  }

  return apiSuccess(coupon, 'Coupon created successfully')
})
