import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { customers } from '../../database/schema'

const updateCustomerSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  email: z.string().email().max(255).optional(),
  phone: z.string().max(50).nullable().optional(),
  status: z.boolean().optional(),
  newsletter: z.boolean().optional(),
  customerGroupId: z.number().int().positive().nullable().optional(),
  password: z.string().min(6).max(100).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid customer ID', 400)

  const body = await validateBody(event, updateCustomerSchema)

  const db = useDB()

  const existing = await db
    .select({ id: customers.id })
    .from(customers)
    .where(and(eq(customers.id, id), eq(customers.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Customer not found', 404)

  // Check email uniqueness if changing email
  if (body.email) {
    const emailExists = await db
      .select({ id: customers.id })
      .from(customers)
      .where(and(eq(customers.tenantId, tenant.id), eq(customers.email, body.email)))
      .limit(1)

    if (emailExists[0] && emailExists[0].id !== id) {
      return apiError('Email already in use', 409)
    }
  }

  const updateData: Record<string, any> = { updatedAt: new Date() }
  if (body.firstName !== undefined) updateData.firstName = body.firstName
  if (body.lastName !== undefined) updateData.lastName = body.lastName
  if (body.email !== undefined) updateData.email = body.email
  if (body.phone !== undefined) updateData.phone = body.phone
  if (body.status !== undefined) updateData.status = body.status
  if (body.newsletter !== undefined) updateData.newsletter = body.newsletter
  if (body.customerGroupId !== undefined) updateData.customerGroupId = body.customerGroupId

  // Hash new password if provided
  if (body.password) {
    updateData.passwordHash = await hashPassword(body.password)
  }

  const [updated] = await db
    .update(customers)
    .set(updateData)
    .where(eq(customers.id, id))
    .returning({
      id: customers.id,
      email: customers.email,
      firstName: customers.firstName,
      lastName: customers.lastName,
      status: customers.status,
    })

  return apiSuccess(updated, 'Customer updated successfully')
})
