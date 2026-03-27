import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { customers } from '../../database/schema'

const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  phone: z.string().max(50).nullable().optional(),
  newsletter: z.boolean().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).max(100).optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const body = await validateBody(event, updateProfileSchema)

  const db = useDB()

  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, session.customerId))
    .limit(1)

  if (!customer) return apiError('Customer not found', 404)

  // If changing password, verify current password
  if (body.newPassword) {
    if (!body.currentPassword) {
      return apiError('Current password is required', 400)
    }
    const valid = await verifyPassword(customer.passwordHash, body.currentPassword)
    if (!valid) {
      return apiError('Current password is incorrect', 400)
    }
  }

  const updateData: Record<string, any> = { updatedAt: new Date() }
  if (body.firstName !== undefined) updateData.firstName = body.firstName
  if (body.lastName !== undefined) updateData.lastName = body.lastName
  if (body.phone !== undefined) updateData.phone = body.phone
  if (body.newsletter !== undefined) updateData.newsletter = body.newsletter
  if (body.newPassword) {
    updateData.passwordHash = await hashPassword(body.newPassword)
  }

  const [updated] = await db
    .update(customers)
    .set(updateData)
    .where(eq(customers.id, session.customerId))
    .returning({
      id: customers.id,
      email: customers.email,
      firstName: customers.firstName,
      lastName: customers.lastName,
      phone: customers.phone,
      newsletter: customers.newsletter,
    })

  return apiSuccess(updated, 'Profile updated successfully')
})
