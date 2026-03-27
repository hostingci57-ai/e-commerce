<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
      {{ t('manufacturer.title', 'Brands') }}
    </h1>

    <!-- Loading -->
    <div v-if="pending" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
      <div v-for="i in 12" :key="i" class="animate-pulse">
        <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
        <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-3 w-3/4 mx-auto" />
      </div>
    </div>

    <!-- Brand grid -->
    <div v-else-if="manufacturers.length > 0" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
      <NuxtLink
        v-for="mfr in manufacturers"
        :key="mfr.id"
        :to="localePath(`/manufacturer/${mfr.slug || mfr.id}`)"
        class="group"
      >
        <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl aspect-square flex items-center justify-center p-6 group-hover:border-primary-500 group-hover:shadow-lg transition-all">
          <img
            v-if="mfr.image"
            :src="mfr.image"
            :alt="mfr.name"
            class="max-w-full max-h-full object-contain grayscale group-hover:grayscale-0 transition-all"
          >
          <span v-else class="text-lg font-semibold text-gray-400 group-hover:text-primary-600 transition-colors">
            {{ mfr.name }}
          </span>
        </div>
        <p class="text-center text-sm font-medium text-gray-700 dark:text-gray-300 mt-2 group-hover:text-primary-600">
          {{ mfr.name }}
        </p>
      </NuxtLink>
    </div>

    <!-- Empty state -->
    <div v-else class="text-center py-20">
      <UIcon name="i-heroicons-building-storefront" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
        {{ t('manufacturer.noBrands', 'No brands available') }}
      </h3>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()

useSeoMeta({
  title: () => t('manufacturer.title', 'Brands'),
  description: () => t('manufacturer.metaDescription', 'Browse all brands'),
})

interface ManufacturerItem {
  id: number
  name: string
  slug: string | null
  image: string | null
}

const { data: mfrData, pending } = await useApi<ManufacturerItem[]>('/api/catalog/manufacturers')
const manufacturers = computed(() => mfrData.value?.data || [])
</script>
