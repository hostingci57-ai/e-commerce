<template>
  <div class="space-y-4">
    <!-- Page header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <UButton
          icon="i-heroicons-arrow-left"
          variant="ghost"
          color="neutral"
          to="/panel/design/themes"
        />
        <div>
          <h2 class="text-xl font-bold">{{ t('panel.themes.customize_title', 'Customize Theme') }}</h2>
          <p class="text-sm text-gray-500">{{ themeName }}</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <UButton
          :label="t('panel.themes.reset', 'Reset')"
          variant="outline"
          icon="i-heroicons-arrow-path"
          @click="resetCustomizations"
        />
        <UButton
          :label="t('panel.save', 'Save')"
          icon="i-heroicons-check"
          :loading="saving"
          @click="saveCustomizations"
        />
      </div>
    </div>

    <!-- Main content: settings panel + preview -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <!-- Left: Settings panel -->
      <div class="xl:col-span-2 space-y-4">
        <!-- Colors -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-swatch" class="text-lg" />
              <h3 class="font-semibold">{{ t('panel.themes.colors', 'Colors') }}</h3>
            </div>
          </template>

          <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div v-for="(label, key) in colorLabels" :key="key">
              <label class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">{{ label }}</label>
              <div class="flex items-center gap-2">
                <input
                  type="color"
                  :value="form.colors[key as keyof typeof form.colors]"
                  class="w-10 h-10 rounded cursor-pointer border border-gray-300 dark:border-gray-600"
                  @input="(e) => form.colors[key as keyof typeof form.colors] = (e.target as HTMLInputElement).value"
                >
                <UInput
                  :model-value="form.colors[key as keyof typeof form.colors]"
                  class="flex-1"
                  size="sm"
                  @update:model-value="(val: string) => form.colors[key as keyof typeof form.colors] = val"
                />
              </div>
            </div>
          </div>
        </UCard>

        <!-- Typography -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-document-text" class="text-lg" />
              <h3 class="font-semibold">{{ t('panel.themes.typography', 'Typography') }}</h3>
            </div>
          </template>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <UFormField :label="t('panel.themes.heading_font', 'Heading Font')">
              <USelect v-model="form.typography.headingFont" :items="fontOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.themes.body_font', 'Body Font')">
              <USelect v-model="form.typography.bodyFont" :items="fontOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.themes.font_size', 'Font Size')">
              <USelect v-model="form.typography.fontSize" :items="fontSizeOptions" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <!-- Layout -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-squares-2x2" class="text-lg" />
              <h3 class="font-semibold">{{ t('panel.themes.layout', 'Layout') }}</h3>
            </div>
          </template>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <UFormField :label="t('panel.themes.header_style', 'Header Style')">
              <USelect v-model="form.layout.headerStyle" :items="headerStyleOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.themes.footer_style', 'Footer Style')">
              <USelect v-model="form.layout.footerStyle" :items="footerStyleOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.themes.product_card_style', 'Product Card Style')">
              <USelect v-model="form.layout.productCardStyle" :items="productCardOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.themes.category_style', 'Category Style')">
              <USelect v-model="form.layout.categoryStyle" :items="categoryStyleOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.themes.homepage_layout', 'Homepage Layout')">
              <USelect v-model="form.layout.homepageLayout" :items="homepageLayoutOptions" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <!-- Components -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-cube" class="text-lg" />
              <h3 class="font-semibold">{{ t('panel.themes.components', 'Components') }}</h3>
            </div>
          </template>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <UFormField :label="t('panel.themes.rounded_corners', 'Rounded Corners')">
              <USelect v-model="form.components.roundedCorners" :items="roundedOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.themes.button_style', 'Button Style')">
              <USelect v-model="form.components.buttonStyle" :items="buttonStyleOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.themes.card_shadow', 'Card Shadow')">
              <USelect v-model="form.components.cardShadow" :items="shadowOptions" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <!-- Custom CSS -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-code-bracket" class="text-lg" />
              <h3 class="font-semibold">{{ t('panel.themes.custom_css', 'Custom CSS') }}</h3>
            </div>
          </template>

          <UTextarea
            v-model="form.customCss"
            :placeholder="t('panel.themes.custom_css_placeholder', '/* Enter your custom CSS here */\n.my-class { color: red; }')"
            :rows="8"
            class="w-full font-mono text-sm"
          />
        </UCard>
      </div>

      <!-- Right: Live preview panel -->
      <div class="space-y-4">
        <UCard class="sticky top-4">
          <template #header>
            <h3 class="font-semibold">{{ t('panel.themes.preview', 'Preview') }}</h3>
          </template>

          <!-- Mini preview card -->
          <div
            class="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700"
            :style="previewStyles"
          >
            <!-- Preview header -->
            <div class="px-3 py-2 border-b flex items-center justify-between" :style="{ borderColor: form.colors.surface, backgroundColor: form.colors.surface }">
              <span class="font-semibold text-sm" :style="{ color: form.colors.primary, fontFamily: form.typography.headingFont }">Store</span>
              <div class="flex items-center gap-1">
                <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: form.colors.primary }" />
                <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: form.colors.secondary }" />
              </div>
            </div>

            <!-- Preview content -->
            <div class="p-3 space-y-3" :style="{ backgroundColor: form.colors.background }">
              <!-- Product card preview -->
              <div
                class="overflow-hidden"
                :style="{
                  borderRadius: previewRounded,
                  boxShadow: previewShadow,
                  border: `1px solid ${form.colors.surface}`,
                }"
              >
                <div class="aspect-video" :style="{ background: `linear-gradient(135deg, ${form.colors.primary}20, ${form.colors.accent}30)` }" />
                <div class="p-2" :style="{ backgroundColor: form.colors.surface }">
                  <div class="h-3 rounded w-3/4 mb-1" :style="{ backgroundColor: form.colors.text + '30' }" />
                  <div class="h-3 rounded w-1/3" :style="{ backgroundColor: form.colors.primary }" />
                  <button
                    class="w-full mt-2 py-1.5 text-xs font-medium"
                    :style="{
                      backgroundColor: form.components.buttonStyle === 'solid' ? form.colors.primary : 'transparent',
                      color: form.components.buttonStyle === 'solid' ? '#fff' : form.colors.primary,
                      border: form.components.buttonStyle === 'outline' ? `1px solid ${form.colors.primary}` : 'none',
                      borderRadius: previewRounded,
                    }"
                  >
                    {{ t('storefront.add_to_cart', 'Add to Cart') }}
                  </button>
                </div>
              </div>

              <!-- Second small card -->
              <div class="flex gap-2">
                <div
                  class="flex-1 overflow-hidden"
                  :style="{
                    borderRadius: previewRounded,
                    boxShadow: previewShadow,
                    border: `1px solid ${form.colors.surface}`,
                  }"
                >
                  <div class="aspect-square" :style="{ background: `linear-gradient(135deg, ${form.colors.secondary}20, ${form.colors.primary}30)` }" />
                  <div class="p-1.5" :style="{ backgroundColor: form.colors.surface }">
                    <div class="h-2 rounded w-2/3 mb-1" :style="{ backgroundColor: form.colors.text + '30' }" />
                    <div class="h-2 rounded w-1/4" :style="{ backgroundColor: form.colors.accent }" />
                  </div>
                </div>
                <div
                  class="flex-1 overflow-hidden"
                  :style="{
                    borderRadius: previewRounded,
                    boxShadow: previewShadow,
                    border: `1px solid ${form.colors.surface}`,
                  }"
                >
                  <div class="aspect-square" :style="{ background: `linear-gradient(135deg, ${form.colors.accent}20, ${form.colors.secondary}30)` }" />
                  <div class="p-1.5" :style="{ backgroundColor: form.colors.surface }">
                    <div class="h-2 rounded w-2/3 mb-1" :style="{ backgroundColor: form.colors.text + '30' }" />
                    <div class="h-2 rounded w-1/4" :style="{ backgroundColor: form.colors.primary }" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Preview footer -->
            <div class="px-3 py-2 text-center" :style="{ backgroundColor: form.colors.text, color: form.colors.background }">
              <span class="text-[10px] opacity-70">Footer</span>
            </div>
          </div>

          <!-- Color swatches summary -->
          <div class="mt-4">
            <p class="text-xs text-gray-500 mb-2">{{ t('panel.themes.color_palette', 'Color Palette') }}</p>
            <div class="flex items-center gap-1">
              <div
                v-for="(color, key) in form.colors"
                :key="key"
                class="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-600 cursor-pointer"
                :style="{ backgroundColor: color }"
                :title="`${key}: ${color}`"
              />
            </div>
          </div>

          <!-- Typography summary -->
          <div class="mt-4">
            <p class="text-xs text-gray-500 mb-1">{{ t('panel.themes.fonts', 'Fonts') }}</p>
            <p class="text-sm" :style="{ fontFamily: form.typography.headingFont }">
              {{ form.typography.headingFont }} <span class="text-gray-400">(heading)</span>
            </p>
            <p class="text-sm" :style="{ fontFamily: form.typography.bodyFont }">
              {{ form.typography.bodyFont }} <span class="text-gray-400">(body)</span>
            </p>
          </div>
        </UCard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ThemeConfig } from '~~/shared/types/entities'

definePageMeta({ layout: 'panel', middleware: ['admin'] })

const { t } = useI18n()
const route = useRoute()
const themeId = Number(route.params.id)

// Fetch theme base data
const { data: themesData } = await useApi<any>('/api/themes')
const allThemes = computed<Array<{ id: number; slug: string; name: string; config: ThemeConfig }>>(() => themesData.value?.data || [])
const baseTheme = computed(() => allThemes.value.find(th => th.id === themeId))
const themeName = computed(() => baseTheme.value?.name ?? 'Theme')

// Fetch tenant's current customizations
const { data: tenantThemeData } = await useApi<any>('/api/tenant/theme')
const existingCustomizations = computed(() => {
  const data = tenantThemeData.value?.data
  if (!data?.tenantTheme || data.tenantTheme.themeId !== themeId) return null
  return {
    customizations: data.tenantTheme.customizations as Partial<ThemeConfig> | null,
    customCss: data.tenantTheme.customCss as string | null,
  }
})

// Form state — initialized from base theme + any existing customizations
const form = reactive({
  colors: {
    primary: '',
    secondary: '',
    accent: '',
    background: '',
    surface: '',
    text: '',
  },
  typography: {
    headingFont: '',
    bodyFont: '',
    fontSize: '',
  },
  layout: {
    headerStyle: '' as string,
    footerStyle: '' as string,
    productCardStyle: '' as string,
    categoryStyle: '' as string,
    homepageLayout: '' as string,
  },
  components: {
    roundedCorners: '' as string,
    buttonStyle: '' as string,
    cardShadow: '' as string,
  },
  customCss: '',
})

// Initialize form from base theme + existing customizations
watch(
  [baseTheme, existingCustomizations],
  () => {
    if (!baseTheme.value) return
    const base = baseTheme.value.config
    const overrides = existingCustomizations.value?.customizations

    form.colors = { ...base.colors, ...overrides?.colors }
    form.typography = { ...base.typography, ...overrides?.typography }
    form.layout = { ...base.layout, ...overrides?.layout }
    form.components = { ...base.components, ...overrides?.components }
    form.customCss = existingCustomizations.value?.customCss || base.custom_css || ''
  },
  { immediate: true },
)

// Dropdown options
const colorLabels: Record<string, string> = {
  primary: t('panel.themes.color_primary', 'Primary'),
  secondary: t('panel.themes.color_secondary', 'Secondary'),
  accent: t('panel.themes.color_accent', 'Accent'),
  background: t('panel.themes.color_background', 'Background'),
  surface: t('panel.themes.color_surface', 'Surface'),
  text: t('panel.themes.color_text', 'Text'),
}

const fontOptions = [
  { label: 'Inter', value: 'Inter' },
  { label: 'Georgia', value: 'Georgia' },
  { label: 'Playfair Display', value: 'Playfair Display' },
  { label: 'Lato', value: 'Lato' },
  { label: 'system-ui', value: 'system-ui' },
  { label: 'Roboto', value: 'Roboto' },
  { label: 'Open Sans', value: 'Open Sans' },
  { label: 'Montserrat', value: 'Montserrat' },
  { label: 'Poppins', value: 'Poppins' },
]

const fontSizeOptions = [
  { label: 'Small (14px)', value: 'sm' },
  { label: 'Base (16px)', value: 'base' },
  { label: 'Large (18px)', value: 'lg' },
  { label: 'Extra Large (20px)', value: 'xl' },
]

const headerStyleOptions = [
  { label: t('panel.themes.header_standard', 'Standard'), value: 'standard' },
  { label: t('panel.themes.header_centered', 'Centered'), value: 'centered' },
  { label: t('panel.themes.header_minimal', 'Minimal'), value: 'minimal' },
  { label: t('panel.themes.header_mega', 'Mega Menu'), value: 'mega' },
]

const footerStyleOptions = [
  { label: t('panel.themes.footer_standard', 'Standard'), value: 'standard' },
  { label: t('panel.themes.footer_minimal', 'Minimal'), value: 'minimal' },
  { label: t('panel.themes.footer_dark', 'Dark'), value: 'dark' },
  { label: t('panel.themes.footer_columns', 'Columns'), value: 'columns' },
]

const productCardOptions = [
  { label: t('panel.themes.card_standard', 'Standard'), value: 'standard' },
  { label: t('panel.themes.card_overlay', 'Overlay'), value: 'overlay' },
  { label: t('panel.themes.card_minimal', 'Minimal'), value: 'minimal' },
  { label: t('panel.themes.card_bordered', 'Bordered'), value: 'bordered' },
]

const categoryStyleOptions = [
  { label: t('panel.themes.category_grid', 'Grid'), value: 'grid' },
  { label: t('panel.themes.category_list', 'List'), value: 'list' },
  { label: t('panel.themes.category_sidebar', 'Sidebar'), value: 'sidebar' },
]

const homepageLayoutOptions = [
  { label: t('panel.themes.homepage_hero', 'Hero Banner'), value: 'hero' },
  { label: t('panel.themes.homepage_slider', 'Slider'), value: 'slider' },
  { label: t('panel.themes.homepage_grid', 'Grid'), value: 'grid' },
  { label: t('panel.themes.homepage_minimal', 'Minimal'), value: 'minimal' },
]

const roundedOptions = [
  { label: t('panel.themes.rounded_none', 'None'), value: 'none' },
  { label: t('panel.themes.rounded_sm', 'Small'), value: 'sm' },
  { label: t('panel.themes.rounded_md', 'Medium'), value: 'md' },
  { label: t('panel.themes.rounded_lg', 'Large'), value: 'lg' },
  { label: t('panel.themes.rounded_full', 'Full'), value: 'full' },
]

const buttonStyleOptions = [
  { label: t('panel.themes.btn_solid', 'Solid'), value: 'solid' },
  { label: t('panel.themes.btn_outline', 'Outline'), value: 'outline' },
  { label: t('panel.themes.btn_ghost', 'Ghost'), value: 'ghost' },
]

const shadowOptions = [
  { label: t('panel.themes.shadow_none', 'None'), value: 'none' },
  { label: t('panel.themes.shadow_sm', 'Small'), value: 'sm' },
  { label: t('panel.themes.shadow_md', 'Medium'), value: 'md' },
  { label: t('panel.themes.shadow_lg', 'Large'), value: 'lg' },
]

// Preview computed styles
const roundedMap: Record<string, string> = {
  none: '0px',
  sm: '0.25rem',
  md: '0.5rem',
  lg: '0.75rem',
  full: '9999px',
}

const shadowMap: Record<string, string> = {
  none: 'none',
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
}

const previewRounded = computed(() => roundedMap[form.components.roundedCorners] || '0.5rem')
const previewShadow = computed(() => shadowMap[form.components.cardShadow] || 'none')

const previewStyles = computed(() => ({
  fontFamily: form.typography.bodyFont,
}))

// Save
const saving = ref(false)

async function saveCustomizations() {
  if (!baseTheme.value) return

  saving.value = true
  try {
    const base = baseTheme.value.config
    const customizations: Partial<ThemeConfig> = {}

    // Only include fields that differ from the base theme
    const colorsChanged = Object.keys(form.colors).some(
      k => form.colors[k as keyof typeof form.colors] !== base.colors[k as keyof typeof base.colors],
    )
    if (colorsChanged) customizations.colors = { ...form.colors }

    const typographyChanged = Object.keys(form.typography).some(
      k => form.typography[k as keyof typeof form.typography] !== base.typography[k as keyof typeof base.typography],
    )
    if (typographyChanged) customizations.typography = { ...form.typography }

    const layoutChanged = Object.keys(form.layout).some(
      k => (form.layout as any)[k] !== (base.layout as any)[k],
    )
    if (layoutChanged) customizations.layout = { ...form.layout } as ThemeConfig['layout']

    const componentsChanged = Object.keys(form.components).some(
      k => (form.components as any)[k] !== (base.components as any)[k],
    )
    if (componentsChanged) customizations.components = { ...form.components } as ThemeConfig['components']

    await $fetch('/api/tenant/theme', {
      method: 'PUT',
      body: {
        themeId,
        customizations: Object.keys(customizations).length > 0 ? customizations : null,
        customCss: form.customCss || null,
      },
    })

    // Update the tenant store for live preview in storefront
    const tenantStore = useTenantStore()
    const mergedConfig: ThemeConfig = {
      colors: { ...base.colors, ...customizations.colors },
      typography: { ...base.typography, ...customizations.typography },
      layout: { ...base.layout, ...customizations.layout } as ThemeConfig['layout'],
      components: { ...base.components, ...customizations.components } as ThemeConfig['components'],
      custom_css: form.customCss || base.custom_css || '',
    }
    tenantStore.setActiveTheme({
      themeId,
      slug: baseTheme.value.slug,
      name: baseTheme.value.name,
      version: '1.0.0',
      config: mergedConfig,
    })
  } catch (err) {
    console.error('[themes] Failed to save:', err)
  } finally {
    saving.value = false
  }
}

function resetCustomizations() {
  if (!baseTheme.value) return
  const base = baseTheme.value.config
  form.colors = { ...base.colors }
  form.typography = { ...base.typography }
  form.layout = { ...base.layout }
  form.components = { ...base.components }
  form.customCss = base.custom_css || ''
}
</script>
