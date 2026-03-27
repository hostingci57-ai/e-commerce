import { randomUUID } from 'crypto'
import { writeFile, mkdir } from 'fs/promises'
import { join, extname } from 'path'

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
]

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const files = await readMultipartFormData(event)
  if (!files || files.length === 0) {
    return apiError('No file uploaded', 400)
  }

  const results = []

  for (const file of files) {
    if (!file.filename || !file.data) continue

    // Validate file type
    const mimeType = file.type || 'application/octet-stream'
    if (!ALLOWED_TYPES.includes(mimeType)) {
      return apiError(`File type ${mimeType} is not allowed`, 400)
    }

    // Validate file size
    if (file.data.length > MAX_FILE_SIZE) {
      return apiError('File size exceeds 10MB limit', 400)
    }

    // Generate unique filename
    const ext = extname(file.filename)
    const uniqueName = `${randomUUID()}${ext}`

    // Create tenant-specific upload directory
    const uploadDir = join(process.cwd(), 'public', 'uploads', tenant.slug)
    await mkdir(uploadDir, { recursive: true })

    // Write file
    const filePath = join(uploadDir, uniqueName)
    await writeFile(filePath, file.data)

    // Return public URL path
    const publicPath = `/uploads/${tenant.slug}/${uniqueName}`

    results.push({
      filename: file.filename,
      path: publicPath,
      size: file.data.length,
      type: mimeType,
    })
  }

  if (results.length === 0) {
    return apiError('No valid files uploaded', 400)
  }

  return apiSuccess(
    results.length === 1 ? results[0] : results,
    'File uploaded successfully',
  )
})
