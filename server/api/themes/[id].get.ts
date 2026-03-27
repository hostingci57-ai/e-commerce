import { eq } from 'drizzle-orm'
import { themes } from '../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid theme ID', 400)

  const db = useDB()

  const result = await db
    .select()
    .from(themes)
    .where(eq(themes.id, id))
    .limit(1)

  if (!result[0]) return apiError('Theme not found', 404)

  return apiSuccess(result[0])
})
