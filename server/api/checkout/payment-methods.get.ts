import { eq } from 'drizzle-orm'
import { settings } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const db = useDB()

  // Fetch payment settings from tenant settings
  const paymentSettings = await db
    .select()
    .from(settings)
    .where(eq(settings.tenantId, tenant.id))

  const paymentGroup = paymentSettings.filter((s) => s.group === 'payment')

  // Default payment methods
  const methods = [
    {
      code: 'bank_transfer',
      title: 'Bank Transfer',
      description: 'Pay via bank transfer',
      enabled: true,
      sortOrder: 1,
    },
    {
      code: 'cash_on_delivery',
      title: 'Cash on Delivery',
      description: 'Pay when you receive your order',
      enabled: true,
      sortOrder: 2,
    },
    {
      code: 'credit_card',
      title: 'Credit Card',
      description: 'Pay with credit/debit card',
      enabled: false,
      sortOrder: 3,
    },
  ]

  // Override with tenant settings if available
  for (const setting of paymentGroup) {
    try {
      const parsed = setting.serialized ? JSON.parse(setting.value ?? '{}') : setting.value
      const method = methods.find((m) => m.code === setting.key)
      if (method && parsed) {
        Object.assign(method, typeof parsed === 'object' ? parsed : { enabled: parsed === '1' })
      }
    } catch {
      // Skip invalid settings
    }
  }

  return apiSuccess(methods.filter((m) => m.enabled).sort((a, b) => a.sortOrder - b.sortOrder))
})
