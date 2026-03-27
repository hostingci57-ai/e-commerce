import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { customers } from '../../database/schema'

const forgotPasswordSchema = z.object({
  email: z.string().email(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, forgotPasswordSchema)

  const db = useDB()

  // Check if customer exists
  const result = await db
    .select({ id: customers.id, email: customers.email })
    .from(customers)
    .where(and(eq(customers.tenantId, tenant.id), eq(customers.email, body.email)))
    .limit(1)

  // Always return success to prevent email enumeration
  if (!result[0]) {
    return apiSuccess(null, 'If the email exists, a reset link has been sent')
  }

  // TODO: Generate reset token, save to DB, send email
  // For now this is a placeholder
  // const token = uuidv4()
  // await sendResetEmail(result[0].email, token)

  return apiSuccess(null, 'If the email exists, a reset link has been sent')
})
