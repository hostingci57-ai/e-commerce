<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Search header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        {{ t('search.title', 'Search Results') }}
      </h1>
      <p v-if="query" class="text-gray-500">
        {{ t('search.resultsFor', 'Results for "{query}"', { query }) }}
        <span v-if="meta" class="text-gray-400">
          ({{ meta.total }} {{ t('search.productsFound', 'products found') }})
        </span>
      </p>
    </div>

    <div class="flex flex-col lg:flex-row gap-8">
      <!-- Sidebar filters -->
      <aside class="w-full lg:w-64 flex-shrink-0">
        <UButton
          class="lg:hidden w-full mb-4"
          variant="outline"
          icon="i-heroicons-funnel"
          @click="showFilters = !showFilters"
        >
          {{ t('search.filters', 'Filters') }}
        </UButton>

        <div :class="['space-y-6', showFilters ? 'block' : 'hidden lg:block']">
          <!-- Price range -->
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-white mb-3">
              {{ t('search.priceRange', 'Price Range') }}
            </h3>
            <div class="flex items-center gap-2">
              <UInput
                v-model.number="filters.priceMin"
                type="number"
                :placeholder="t('search.min', 'Min')"
                size="sm"
                class="w-full"
              />
              <span class="text-gray-400">-</span>
              <UInput
                v-model.number="filters.priceMax"
                type="number"
                :placeholder="t('search.max', 'Max')"
                size="sm"
                class="w-full"
              />
            </div>
            <UButton size="xs" variant="soft" class="mt-2" @click="applyFilters">
              {{ t('search.apply', 'Apply') }}
            </UButton>
          </div>

          <!-- Manufacturers -->
          <div v-if="availableManufacturers.length > 0">
            <h3 class="font-semibold text-gray-900 dark:text-white mb-3">
              {{ t('search.brands', 'Brands') }}
            </h3>
            <div class="space-y-2">
              <label
                v-for="mfr in availableManufacturers"
                :key="mfr.id"
                class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
              >
                <input
                  v-model="filters.manufacturers"
                  type="checkbox"
                  :value="mfr.id"
                  class="rounded"
                  @change="applyFilters"
                >
                {{ mfr.name }}
              </label>
            </div>
          </div>

          <UButton
            v-if="hasActiveFilters"
            variant="ghost"
            color="error"
            size="sm"
            block
            @click="clearFilters"
          >
            {{ t('search.clearFilters', 'Clear All Filters') }}
          </UButton>
        </div>
      </aside>

      <!-- Results -->
      <div class="flex-1">
        <!-- Toolbar -->
        <div class="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div />
          <USelect
            v-model="sortBy"
            :items="sortOptions"
            size="sm"
            class="w-44"
            @update:model-value="applyFilters"
          />
        </div>

        <!-- Loading -->
        <div v-if="searchPending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="i in 6" :key="i" class="animate-pulse">
            <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
            <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-3 w-3/4" />
            <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-2 w-1/2" />
          </div>
        </div>

        <!-- Products -->
        <template v-else>
          <div v-if="products.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProductCard
              v-for="p in products"
              :key="p.id"
              :product="p"
            />
          </div>

          <!-- Empty state -->
          <div v-else class="text-center py-20">
            <UIcon name="i-heroicons-magnifying-glass" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {{ t('search.noResults', 'No results found') }}
            </h3>
            <p class="text-gray-500 text-sm mb-6">
              {{ t('search.noResultsDesc', 'Try different keywords or remove some filters.') }}
            </p>
            <UButton :to="localePath('/')" variant="outline">
              {{ t('common.backToHome', 'Back to Home') }}
            </UButton>
          </div>
        </template>

        <!-- Pagination -->
        <div v-if="meta && meta.totalPages > 1" class="flex justify-center mt-8">
          <UPagination
            v-model="currentPage"
            :total="meta.total"
            :items-per-page="meta.limit"
            @update:model-value="applyFilters"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()
const route = useRoute()
const router = useRouter()

const query = computed(() => route.query.q as string || '')
const currentPage = ref(Number(route.query.page) || 1)
const sortBy = ref(route.query.sort as string || 'default')

useSeoMeta({
  title: () => `${t('search.title', 'Search')}: ${query.value}`,
})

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

interface ManufacturerItem {
  id: number
  name: string
}

const showFilters = ref(false)

const filters = reactive({
  priceMin: undefined as number | undefined,
  priceMax: undefined as number | undefined,
  manufacturers: [] as number[],
})

const sortOptions = [
  { label: t('search.sortDefault', 'Relevance'), value: 'default' },
  { label: t('search.sortNameAZ', 'Name (A-Z)'), value: 'name_asc' },
  { label: t('search.sortNameZA', 'Name (Z-A)'), value: 'name_desc' },
  { label: t('search.sortPriceLow', 'Price (Low to High)'), value: 'price_asc' },
  { label: t('search.sortPriceHigh', 'Price (High to Low)'), value: 'price_desc' },
  { label: t('search.sortNewest', 'Newest'), value: 'newest' },
]

const hasActiveFilters = computed(() =>
  filters.priceMin !== undefined ||
  filters.priceMax !== undefined ||
  filters.manufacturers.length > 0,
)

const queryParams = computed(() => ({
  q: query.value,
  page: currentPage.value,
  limit: 12,
  sort: sortBy.value,
  ...(filters.priceMin !== undefined && { priceMin: filters.priceMin }),
  ...(filters.priceMax !== undefined && { priceMax: filters.priceMax }),
  ...(filters.manufacturers.length > 0 && { manufacturers: filters.manufacturers.join(',') }),
}))

const { data: searchData, pending: searchPending } = await useApi<ProductItem[]>('/api/catalog/products', {
  query: queryParams,
  key: 'search-products',
  watch: [queryParams],
})

const products = computed(() => searchData.value?.data || [])
const meta = computed(() => (searchData.value as any)?.meta || null)

// Available manufacturers for search results
const { data: mfrData } = await useApi<ManufacturerItem[]>('/api/catalog/manufacturers', {
  query: { search: query.value },
  key: 'search-mfrs',
})
const availableManufacturers = computed(() => mfrData.value?.data || [])

function applyFilters() {
  currentPage.value = 1
  router.replace({
    query: {
      ...route.query,
      page: '1',
      sort: sortBy.value,
    },
  })
}

function clearFilters() {
  filters.priceMin = undefined
  filters.priceMax = undefined
  filters.manufacturers = []
  sortBy.value = 'default'
  applyFilters()
}
</script>
