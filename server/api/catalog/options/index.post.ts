import { z } from 'zod'
import {
  options,
  optionDescriptions,
  optionValues,
  optionValueDescriptions,
} from '../../../database/schema'

const valueDescSchema = z.object({
  languageId: z.number().int().positive(),
  name: z.string().min(1).max(255),
})

const valueSchema = z.object({
  image: z.string().max(500).optional(),
  sortOrder: z.number().int().default(0),
  descriptions: z.array(valueDescSchema).min(1),
})

const descriptionSchema = z.object({
  languageId: z.number().int().positive(),
  name: z.string().min(1).max(255),
})

const createOptionSchema = z.object({
  type: z.string().min(1).max(50), // select, radio, checkbox, text, textarea, etc.
  sortOrder: z.number().int().default(0),
  descriptions: z.array(descriptionSchema).min(1),
  values: z.array(valueSchema).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createOptionSchema)

  const db = useDB()

  // Create option
  const [option] = await db
    .insert(options)
    .values({
      tenantId: tenant.id,
      type: body.type,
      sortOrder: body.sortOrder,
    })
    .returning()

  // Insert descriptions
  await db.insert(optionDescriptions).values(
    body.descriptions.map((d) => ({
      optionId: option.id,
      languageId: d.languageId,
      name: d.name,
    })),
  )

  // Insert values with their descriptions
  if (body.values && body.values.length > 0) {
    for (const val of body.values) {
      const [optionValue] = await db
        .insert(optionValues)
        .values({
          optionId: option.id,
          image: val.image ?? null,
          sortOrder: val.sortOrder,
        })
        .returning()

      await db.insert(optionValueDescriptions).values(
        val.descriptions.map((d) => ({
          optionValueId: optionValue.id,
          languageId: d.languageId,
          name: d.name,
        })),
      )
    }
  }

  return apiSuccess(option, 'Option created successfully')
})
