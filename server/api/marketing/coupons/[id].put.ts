import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { coupons, couponCategories, couponProducts } from '../../../database/schema'

const updateCouponSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  code: z.string().min(1).max(50).optional(),
  type: z.enum(['P', 'F']).optional(),
  discount: z.coerce.number().min(0).optional(),
  total: z.coerce.number().min(0).optional(),
  usesTotal: z.number().int().min(0).optional(),
  usesCustomer: z.number().int().min(0).optional(),
  status: z.boolean().optional(),
  dateStart: z.string().nullable().optional(),
  dateEnd: z.string().nullable().optional(),
  categoryIds: z.array(z.number().int().positive()).optional(),
  productIds: z.array(z.number().int().positive()).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid coupon ID', 400)

  const body = await validateBody(event, updateCouponSchema)

  const db = useDB()

  const existing = await db
    .select({ id: coupons.id })
    .from(coupons)
    .where(and(eq(coupons.id, id), eq(coupons.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Coupon not found', 404)

  // Check code uniqueness if changing code
  if (body.code) {
    const codeExists = await db
      .select({ id: coupons.id })
      .from(coupons)
      .where(and(eq(coupons.tenantId, tenant.id), eq(coupons.code, body.code)))
      .limit(1)

    if (codeExists[0] && codeExists[0].id !== id) {
      return apiError('Coupon code already in use', 409)
    }
  }

  const updateData: Record<string, any> = {}
  if (body.name !== undefined) updateData.name = body.name
  if (body.code !== undefined) updateData.code = body.code
  if (body.type !== undefined) updateData.type = body.type
  if (body.discount !== undefined) updateData.discount = String(body.discount)
  if (body.total !== undefined) updateData.total = String(body.total)
  if (body.usesTotal !== undefined) updateData.usesTotal = body.usesTotal
  if (body.usesCustomer !== undefined) updateData.usesCustomer = body.usesCustomer
  if (body.status !== undefined) updateData.status = body.status
  if (body.dateStart !== undefined) updateData.dateStart = body.dateStart
  if (body.dateEnd !== undefined) updateData.dateEnd = body.dateEnd

  const [updated] = await db
    .update(coupons)
    .set(updateData)
    .where(eq(coupons.id, id))
    .returning()

  // Replace category relations if provided
  if (body.categoryIds !== undefined) {
    await db.delete(couponCategories).where(eq(couponCategories.couponId, id))
    if (body.categoryIds.length > 0) {
      await db.insert(couponCategories).values(
        body.categoryIds.map((catId) => ({ couponId: id, categoryId: catId })),
      )
    }
  }

  // Replace product relations if provided
  if (body.productIds !== undefined) {
    await db.delete(couponProducts).where(eq(couponProducts.couponId, id))
    if (body.productIds.length > 0) {
      await db.insert(couponProducts).values(
        body.productIds.map((prodId) => ({ couponId: id, productId: prodId })),
      )
    }
  }

  return apiSuccess(updated, 'Coupon updated successfully')
})
