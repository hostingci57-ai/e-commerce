import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { zones } from '../../database/schema'

const querySchema = z.object({
  countryId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const query = validateQuery(event, querySchema)
  const db = useDB()

  const conditions = [eq(zones.status, true)]
  if (query.countryId) {
    conditions.push(eq(zones.countryId, query.countryId))
  }

  const data = await db
    .select()
    .from(zones)
    .where(and(...conditions))
    .orderBy(zones.name)

  return apiSuccess(data)
})
