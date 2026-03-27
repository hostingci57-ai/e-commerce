export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)

  if (!tenant) return apiError('Tenant not found', 404)
  if (!tenant.status) return apiError('Store is currently unavailable', 503)

  return apiSuccess({
    id: tenant.id,
    name: tenant.name,
    slug: tenant.slug,
    plan: tenant.plan,
  })
})
