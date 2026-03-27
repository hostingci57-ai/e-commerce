<template>
  <div class="space-y-6">
    <!-- Page header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold">{{ t('panel.themes.title', 'Themes') }}</h2>
        <p class="text-sm text-gray-500 mt-1">{{ t('panel.themes.subtitle', 'Choose and customize a theme for your storefront.') }}</p>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <UCard v-for="i in 3" :key="i" class="animate-pulse">
        <div class="aspect-video bg-gray-200 dark:bg-gray-700 rounded-lg mb-4" />
        <div class="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2" />
        <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
      </UCard>
    </div>

    <!-- Themes grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <UCard
        v-for="theme in themes"
        :key="theme.id"
        class="overflow-hidden hover:shadow-lg transition-shadow relative"
      >
        <!-- Active badge -->
        <UBadge
          v-if="isActiveTheme(theme.id)"
          color="success"
          variant="solid"
          :label="t('panel.themes.active', 'Active')"
          class="absolute top-3 right-3 z-10"
        />

        <!-- Theme preview -->
        <div class="aspect-video rounded-lg overflow-hidden mb-4 border border-gray-200 dark:border-gray-700">
          <div
            v-if="theme.previewImage"
            class="w-full h-full bg-center bg-cover"
            :style="{ backgroundImage: `url(${theme.previewImage})` }"
          />
          <div
            v-else
            class="w-full h-full flex items-center justify-center"
            :style="themePreviewGradient(theme.config)"
          >
            <span class="text-white text-2xl font-bold drop-shadow-lg">{{ theme.name }}</span>
          </div>
        </div>

        <!-- Theme info -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-lg">{{ theme.name }}</h3>
            <span class="text-xs text-gray-400">v{{ theme.version }}</span>
          </div>
          <p class="text-sm text-gray-500 line-clamp-2">{{ theme.description }}</p>

          <!-- Color swatches -->
          <div class="flex items-center gap-1.5 mt-3">
            <div
              v-for="color in getThemeColors(theme.config)"
              :key="color"
              class="w-5 h-5 rounded-full border border-gray-200 dark:border-gray-600"
              :style="{ backgroundColor: color }"
              :title="color"
            />
          </div>

          <!-- Layout info badges -->
          <div class="flex flex-wrap gap-1.5 mt-2">
            <UBadge variant="subtle" color="neutral" size="xs" :label="theme.config.layout.headerStyle" />
            <UBadge variant="subtle" color="neutral" size="xs" :label="theme.config.layout.productCardStyle" />
            <UBadge variant="subtle" color="neutral" size="xs" :label="theme.config.components.buttonStyle" />
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <UButton
            v-if="!isActiveTheme(theme.id)"
            :label="t('panel.themes.use_theme', 'Use This Theme')"
            icon="i-heroicons-check"
            color="primary"
            class="flex-1"
            :loading="activatingId === theme.id"
            @click="activateTheme(theme.id)"
          />
          <UButton
            v-else
            :label="t('panel.themes.current', 'Current Theme')"
            icon="i-heroicons-check-circle"
            color="success"
            variant="soft"
            class="flex-1"
            disabled
          />
          <UButton
            :label="t('panel.themes.customize', 'Customize')"
            icon="i-heroicons-paint-brush"
            variant="outline"
            :to="`/panel/design/themes/${theme.id}`"
          />
        </div>
      </UCard>
    </div>

    <!-- Empty state -->
    <UCard v-if="!loading && themes.length === 0" class="text-center py-12">
      <UIcon name="i-heroicons-paint-brush" class="text-4xl text-gray-300 mb-4" />
      <p class="text-gray-500">{{ t('panel.themes.empty', 'No themes available. Run the seed script to add themes.') }}</p>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import type { ThemeConfig } from '~~/shared/types/entities'

definePageMeta({ layout: 'panel', middleware: ['admin'] })

const { t } = useI18n()

// Fetch all themes
const { data: themesData, pending: loading, refresh } = await useApi<any>('/api/themes')
const themes = computed<Array<{ id: number; slug: string; name: string; description: string; version: string; previewImage: string | null; isDefault: boolean; config: ThemeConfig; status: boolean }>>(() => themesData.value?.data || [])

// Fetch current tenant theme
const { data: tenantThemeData, refresh: refreshTenantTheme } = await useApi<any>('/api/tenant/theme')
const activeThemeId = computed(() => {
  const data = tenantThemeData.value?.data
  if (!data) return null
  if (data.tenantTheme) return data.tenantTheme.themeId
  if (data.activeTheme) return data.activeTheme.id
  return null
})

function isActiveTheme(themeId: number): boolean {
  return activeThemeId.value === themeId
}

// Activate theme
const activatingId = ref<number | null>(null)

async function activateTheme(themeId: number) {
  activatingId.value = themeId
  try {
    await $fetch('/api/tenant/theme', {
      method: 'PUT',
      body: { themeId },
    })
    await refreshTenantTheme()

    // Update the tenant store's active theme
    const tenantStore = useTenantStore()
    const selectedTheme = themes.value.find(th => th.id === themeId)
    if (selectedTheme) {
      tenantStore.setActiveTheme({
        themeId: selectedTheme.id,
        slug: selectedTheme.slug,
        name: selectedTheme.name,
        version: selectedTheme.version,
        config: selectedTheme.config,
      })
    }
  } catch (err) {
    console.error('[themes] Failed to activate:', err)
  } finally {
    activatingId.value = null
  }
}

// Helpers
function getThemeColors(config: ThemeConfig): string[] {
  return [
    config.colors.primary,
    config.colors.secondary,
    config.colors.accent,
    config.colors.background,
    config.colors.surface,
    config.colors.text,
  ]
}

function themePreviewGradient(config: ThemeConfig): Record<string, string> {
  return {
    background: `linear-gradient(135deg, ${config.colors.primary} 0%, ${config.colors.secondary} 50%, ${config.colors.accent} 100%)`,
  }
}
</script>
