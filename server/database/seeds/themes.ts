import type { ThemeConfig } from '../schema/theme'

export interface ThemeSeed {
  slug: string
  name: string
  description: string
  version: string
  previewImage: string | null
  isDefault: boolean
  config: ThemeConfig
  status: boolean
}

export const themeSeeds: ThemeSeed[] = [
  // ── Default — Standard e-commerce ──
  {
    slug: 'default',
    name: 'Default',
    description: 'Clean and professional standard e-commerce theme. Logo left, search center, icons right. Perfect for any store.',
    version: '1.0.0',
    previewImage: '/images/themes/default-preview.png',
    isDefault: true,
    config: {
      colors: {
        primary: '#16a34a',
        secondary: '#0f766e',
        accent: '#f59e0b',
        background: '#ffffff',
        surface: '#f8fafc',
        text: '#0f172a',
      },
      typography: {
        headingFont: 'Inter',
        bodyFont: 'Inter',
        fontSize: 'base',
      },
      layout: {
        headerStyle: 'standard',
        footerStyle: 'standard',
        productCardStyle: 'standard',
        categoryStyle: 'grid',
        homepageLayout: 'hero',
      },
      components: {
        roundedCorners: 'md',
        buttonStyle: 'solid',
        cardShadow: 'sm',
      },
      custom_css: '',
    },
    status: true,
  },

  // ── Modern — Bold visuals, large imagery ──
  {
    slug: 'modern',
    name: 'Modern',
    description: 'Bold and contemporary design with large visuals, hover overlays, and modern typography. Ideal for fashion and lifestyle brands.',
    version: '1.0.0',
    previewImage: '/images/themes/modern-preview.png',
    isDefault: false,
    config: {
      colors: {
        primary: '#6366f1',
        secondary: '#8b5cf6',
        accent: '#ec4899',
        background: '#ffffff',
        surface: '#f1f5f9',
        text: '#1e293b',
      },
      typography: {
        headingFont: 'Inter',
        bodyFont: 'Inter',
        fontSize: 'lg',
      },
      layout: {
        headerStyle: 'centered',
        footerStyle: 'dark',
        productCardStyle: 'overlay',
        categoryStyle: 'grid',
        homepageLayout: 'slider',
      },
      components: {
        roundedCorners: 'lg',
        buttonStyle: 'solid',
        cardShadow: 'md',
      },
      custom_css: '',
    },
    status: true,
  },

  // ── Classic — Traditional e-commerce ──
  {
    slug: 'classic',
    name: 'Classic',
    description: 'Traditional e-commerce layout with mega menu navigation and detailed product cards. Great for stores with large catalogs.',
    version: '1.0.0',
    previewImage: '/images/themes/classic-preview.png',
    isDefault: false,
    config: {
      colors: {
        primary: '#2563eb',
        secondary: '#1d4ed8',
        accent: '#dc2626',
        background: '#ffffff',
        surface: '#f9fafb',
        text: '#111827',
      },
      typography: {
        headingFont: 'Georgia',
        bodyFont: 'system-ui',
        fontSize: 'base',
      },
      layout: {
        headerStyle: 'mega',
        footerStyle: 'columns',
        productCardStyle: 'bordered',
        categoryStyle: 'sidebar',
        homepageLayout: 'grid',
      },
      components: {
        roundedCorners: 'sm',
        buttonStyle: 'outline',
        cardShadow: 'none',
      },
      custom_css: '',
    },
    status: true,
  },

  // ── Minimal — Clean, whitespace-rich ──
  {
    slug: 'minimal',
    name: 'Minimal',
    description: 'Ultra-clean design with generous whitespace and simple typography. Perfect for curated, boutique-style stores.',
    version: '1.0.0',
    previewImage: '/images/themes/minimal-preview.png',
    isDefault: false,
    config: {
      colors: {
        primary: '#18181b',
        secondary: '#3f3f46',
        accent: '#18181b',
        background: '#ffffff',
        surface: '#fafafa',
        text: '#09090b',
      },
      typography: {
        headingFont: 'system-ui',
        bodyFont: 'system-ui',
        fontSize: 'sm',
      },
      layout: {
        headerStyle: 'minimal',
        footerStyle: 'minimal',
        productCardStyle: 'minimal',
        categoryStyle: 'grid',
        homepageLayout: 'minimal',
      },
      components: {
        roundedCorners: 'none',
        buttonStyle: 'ghost',
        cardShadow: 'none',
      },
      custom_css: '',
    },
    status: true,
  },

  // ── Elegant — Luxury, sophisticated ──
  {
    slug: 'elegant',
    name: 'Elegant',
    description: 'Luxurious and sophisticated design with gold accents and dark tones. Ideal for jewelry, fashion, and premium brands.',
    version: '1.0.0',
    previewImage: '/images/themes/elegant-preview.png',
    isDefault: false,
    config: {
      colors: {
        primary: '#b45309',
        secondary: '#92400e',
        accent: '#d97706',
        background: '#0c0a09',
        surface: '#1c1917',
        text: '#fafaf9',
      },
      typography: {
        headingFont: 'Playfair Display',
        bodyFont: 'Lato',
        fontSize: 'base',
      },
      layout: {
        headerStyle: 'centered',
        footerStyle: 'dark',
        productCardStyle: 'overlay',
        categoryStyle: 'grid',
        homepageLayout: 'hero',
      },
      components: {
        roundedCorners: 'sm',
        buttonStyle: 'solid',
        cardShadow: 'lg',
      },
      custom_css: '',
    },
    status: true,
  },
]

// ── Runner: Insert seed data into the database ──
async function runSeed() {
  const { drizzle } = await import('drizzle-orm/node-postgres')
  const pg = await import('pg')
  const { themes } = await import('../schema/theme')
  const { sql } = await import('drizzle-orm')

  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error('[seed] DATABASE_URL is not set')
    process.exit(1)
  }

  const pool = new pg.default.Pool({ connectionString: databaseUrl })
  const db = drizzle(pool)

  console.log('[seed] Seeding themes...')

  for (const seed of themeSeeds) {
    try {
      // Upsert: insert or update on conflict (slug)
      await db
        .insert(themes)
        .values({
          slug: seed.slug,
          name: seed.name,
          description: seed.description,
          version: seed.version,
          previewImage: seed.previewImage,
          isDefault: seed.isDefault,
          config: seed.config,
          status: seed.status,
        })
        .onConflictDoUpdate({
          target: themes.slug,
          set: {
            name: seed.name,
            description: seed.description,
            version: seed.version,
            previewImage: seed.previewImage,
            isDefault: seed.isDefault,
            config: seed.config,
            status: seed.status,
            updatedAt: new Date(),
          },
        })

      console.log(`  [+] ${seed.slug} — ${seed.name}`)
    } catch (err: any) {
      console.error(`  [!] ${seed.slug} failed:`, err.message)
    }
  }

  console.log('[seed] Done. Inserted/updated', themeSeeds.length, 'themes.')

  await pool.end()
  process.exit(0)
}

// Run when executed directly: node/tsx server/database/seeds/themes.ts
if (typeof require !== 'undefined' && require.main === module) {
  runSeed()
} else if (import.meta.url && typeof process !== 'undefined') {
  // ESM entrypoint detection
  const isMain = process.argv[1] && import.meta.url.includes(process.argv[1].replace(/\\/g, '/'))
  if (isMain) {
    runSeed()
  }
}

export { runSeed }
