import { eq, and, gte, lte, sql } from 'drizzle-orm'
import { z } from 'zod'
import { coupons, couponHistory } from '../../../database/schema'

const validateCouponSchema = z.object({
  code: z.string().min(1),
  orderTotal: z.coerce.number().min(0).optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, validateCouponSchema)

  const db = useDB()

  // Find coupon
  const [coupon] = await db
    .select()
    .from(coupons)
    .where(
      and(
        eq(coupons.tenantId, tenant.id),
        eq(coupons.code, body.code),
        eq(coupons.status, true),
      ),
    )
    .limit(1)

  if (!coupon) return apiError('Invalid coupon code', 404)

  // Check date validity
  const now = new Date().toISOString().split('T')[0]
  if (coupon.dateStart && coupon.dateStart > now) {
    return apiError('Coupon is not yet active', 400)
  }
  if (coupon.dateEnd && coupon.dateEnd < now) {
    return apiError('Coupon has expired', 400)
  }

  // Check minimum order total
  if (body.orderTotal !== undefined && Number(coupon.total) > 0) {
    if (body.orderTotal < Number(coupon.total)) {
      return apiError(`Minimum order amount is ${coupon.total}`, 400)
    }
  }

  // Check total uses
  if (coupon.usesTotal && coupon.usesTotal > 0) {
    const [usageCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(couponHistory)
      .where(eq(couponHistory.couponId, coupon.id))

    if (Number(usageCount.count) >= coupon.usesTotal) {
      return apiError('Coupon usage limit reached', 400)
    }
  }

  // Check per-customer uses
  const session = await getSession(event)
  if (coupon.usesCustomer && coupon.usesCustomer > 0 && session?.customerId) {
    const [customerUsage] = await db
      .select({ count: sql<number>`count(*)` })
      .from(couponHistory)
      .where(
        and(
          eq(couponHistory.couponId, coupon.id),
          eq(couponHistory.customerId, session.customerId),
        ),
      )

    if (Number(customerUsage.count) >= coupon.usesCustomer) {
      return apiError('You have already used this coupon the maximum number of times', 400)
    }
  }

  // Calculate discount
  let discountAmount = Number(coupon.discount)
  if (coupon.type === 'P' && body.orderTotal !== undefined) {
    discountAmount = (body.orderTotal * Number(coupon.discount)) / 100
  }

  return apiSuccess({
    valid: true,
    coupon: {
      id: coupon.id,
      name: coupon.name,
      code: coupon.code,
      type: coupon.type,
      discount: coupon.discount,
    },
    discountAmount: String(discountAmount.toFixed(4)),
  })
})
