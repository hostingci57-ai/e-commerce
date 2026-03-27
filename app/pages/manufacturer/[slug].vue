<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Loading -->
    <div v-if="pending" class="animate-pulse space-y-6">
      <div class="flex items-center gap-4">
        <div class="bg-gray-200 dark:bg-gray-800 rounded-xl w-20 h-20" />
        <div class="bg-gray-200 dark:bg-gray-800 rounded h-8 w-1/3" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="i in 8" :key="i">
          <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-3 w-3/4" />
        </div>
      </div>
    </div>

    <template v-else>
      <!-- Breadcrumb -->
      <nav class="mb-6 text-sm text-gray-500">
        <ol class="flex items-center gap-1.5">
          <li><NuxtLink :to="localePath('/')" class="hover:text-primary-600">{{ t('nav.home', 'Home') }}</NuxtLink></li>
          <li>/</li>
          <li><NuxtLink :to="localePath('/manufacturer')" class="hover:text-primary-600">{{ t('manufacturer.title', 'Brands') }}</NuxtLink></li>
          <li>/</li>
          <li class="text-gray-900 dark:text-white font-medium">{{ manufacturer?.name }}</li>
        </ol>
      </nav>

      <!-- Brand header -->
      <div class="flex items-center gap-6 mb-8">
        <div v-if="manufacturer?.image" class="w-20 h-20 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl flex items-center justify-center p-3">
          <img :src="manufacturer.image" :alt="manufacturer.name" class="max-w-full max-h-full object-contain">
        </div>
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white">{{ manufacturer?.name }}</h1>
          <p v-if="manufacturer?.description" class="text-gray-500 mt-1">{{ manufacturer.description }}</p>
        </div>
      </div>

      <!-- Toolbar -->
      <div class="flex items-center justify-between mb-6 flex-wrap gap-4">
        <p class="text-sm text-gray-500">
          {{ t('manufacturer.productsFound', '{total} products', { total: meta?.total || 0 }) }}
        </p>
        <USelect
          v-model="sortBy"
          :items="sortOptions"
          size="sm"
          class="w-44"
        />
      </div>

      <!-- Products -->
      <div v-if="products.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <ProductCard
          v-for="p in products"
          :key="p.id"
          :product="p"
        />
      </div>

      <!-- Empty -->
      <div v-else class="text-center py-20">
        <UIcon name="i-heroicons-shopping-bag" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
          {{ t('manufacturer.noProducts', 'No products found for this brand') }}
        </h3>
      </div>

      <!-- Pagination -->
      <div v-if="meta && meta.totalPages > 1" class="flex justify-center mt-8">
        <UPagination
          v-model="currentPage"
          :total="meta.total"
          :items-per-page="meta.limit"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()
const route = useRoute()
const slug = computed(() => route.params.slug as string)

interface ManufacturerDetail {
  id: number
  name: string
  image: string | null
  description: string | null
}

interface ProductItem {
  id: number
  name: string
  slug: string
  image: string | null
  price: number
  specialPrice: number | null
  rating: number
  reviewCount: number
  inStock: boolean
}

const { data: mfrData, pending } = await useApi<ManufacturerDetail>(`/api/catalog/manufacturers/by-slug/${slug.value}`)
const manufacturer = computed(() => mfrData.value?.data || null)

useSeoMeta({
  title: () => manufacturer.value?.name || t('manufacturer.title', 'Brand'),
  description: () => manufacturer.value?.description || '',
})

const currentPage = ref(1)
const sortBy = ref('default')

const sortOptions = [
  { label: t('manufacturer.sortDefault', 'Default'), value: 'default' },
  { label: t('manufacturer.sortNameAZ', 'Name (A-Z)'), value: 'name_asc' },
  { label: t('manufacturer.sortPriceLow', 'Price (Low to High)'), value: 'price_asc' },
  { label: t('manufacturer.sortPriceHigh', 'Price (High to Low)'), value: 'price_desc' },
  { label: t('manufacturer.sortNewest', 'Newest'), value: 'newest' },
]

const queryParams = computed(() => ({
  manufacturerSlug: slug.value,
  page: currentPage.value,
  limit: 12,
  sort: sortBy.value,
}))

const { data: productsData } = await useApi<ProductItem[]>('/api/catalog/products', {
  query: queryParams,
  key: `manufacturer-products-${slug.value}`,
  watch: [queryParams],
})

const products = computed(() => productsData.value?.data || [])
const meta = computed(() => (productsData.value as any)?.meta || null)
</script>
