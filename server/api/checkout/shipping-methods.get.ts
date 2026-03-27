import { eq } from 'drizzle-orm'
import { settings } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const db = useDB()

  // Fetch shipping methods from tenant settings
  const shippingSettings = await db
    .select()
    .from(settings)
    .where(eq(settings.tenantId, tenant.id))

  const shippingGroup = shippingSettings.filter((s) => s.group === 'shipping')

  // Default shipping methods (can be overridden by tenant settings)
  const methods = [
    {
      code: 'flat_rate',
      title: 'Flat Rate Shipping',
      cost: '10.00',
      description: 'Fixed rate shipping',
      enabled: true,
    },
    {
      code: 'free_shipping',
      title: 'Free Shipping',
      cost: '0.00',
      description: 'Free shipping for orders over minimum amount',
      enabled: true,
      minimumOrder: '100.00',
    },
    {
      code: 'pickup',
      title: 'Store Pickup',
      cost: '0.00',
      description: 'Pick up from store location',
      enabled: true,
    },
  ]

  // Override with tenant settings if available
  for (const setting of shippingGroup) {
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

  return apiSuccess(methods.filter((m) => m.enabled))
})
