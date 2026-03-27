<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Loading -->
    <div v-if="pending" class="animate-pulse space-y-6">
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-8 w-1/3" />
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="i in 8" :key="i">
          <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-3 w-3/4" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-2 w-1/2" />
        </div>
      </div>
    </div>

    <template v-else>
      <!-- Breadcrumb -->
      <nav class="mb-6 text-sm text-gray-500">
        <ol class="flex items-center gap-1.5 flex-wrap">
          <li><NuxtLink :to="localePath('/')" class="hover:text-primary-600">{{ t('nav.home', 'Home') }}</NuxtLink></li>
          <li>/</li>
          <li v-if="category?.parent">
            <NuxtLink :to="localePath(`/category/${category.parent.slug}`)" class="hover:text-primary-600">
              {{ category.parent.name }}
            </NuxtLink>
          </li>
          <li v-if="category?.parent">/</li>
          <li class="text-gray-900 dark:text-white font-medium">{{ category?.name || slug }}</li>
        </ol>
      </nav>

      <!-- Category header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">{{ category?.name }}</h1>
        <p v-if="category?.description" class="text-gray-500 max-w-2xl">{{ category.description }}</p>
      </div>

      <div class="flex flex-col lg:flex-row gap-8">
        <!-- Sidebar filters -->
        <aside class="w-full lg:w-64 flex-shrink-0">
          <!-- Mobile filter toggle -->
          <UButton
            class="lg:hidden w-full mb-4"
            variant="outline"
            icon="i-heroicons-funnel"
            @click="showFilters = !showFilters"
          >
            {{ t('category.filters', 'Filters') }}
          </UButton>

          <div :class="['space-y-6', showFilters ? 'block' : 'hidden lg:block']">
            <!-- Subcategories -->
            <div v-if="category?.children && category.children.length > 0">
              <h3 class="font-semibold text-gray-900 dark:text-white mb-3">
                {{ t('category.subcategories', 'Subcategories') }}
              </h3>
              <ul class="space-y-1">
                <li v-for="child in category.children" :key="child.id">
                  <NuxtLink
                    :to="localePath(`/category/${child.slug}`)"
                    class="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 block py-1"
                  >
                    {{ child.name }}
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <!-- Price range -->
            <div>
              <h3 class="font-semibold text-gray-900 dark:text-white mb-3">
                {{ t('category.priceRange', 'Price Range') }}
              </h3>
              <div class="flex items-center gap-2">
                <UInput
                  v-model.number="filters.priceMin"
                  type="number"
                  :placeholder="t('category.min', 'Min')"
                  size="sm"
                  class="w-full"
                />
                <span class="text-gray-400">-</span>
                <UInput
                  v-model.number="filters.priceMax"
                  type="number"
                  :placeholder="t('category.max', 'Max')"
                  size="sm"
                  class="w-full"
                />
              </div>
              <UButton
                size="xs"
                variant="soft"
                class="mt-2"
                @click="applyFilters"
              >
                {{ t('category.apply', 'Apply') }}
              </UButton>
            </div>

            <!-- Manufacturers/Brands -->
            <div v-if="availableManufacturers.length > 0">
              <h3 class="font-semibold text-gray-900 dark:text-white mb-3">
                {{ t('category.brands', 'Brands') }}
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

            <!-- Clear filters -->
            <UButton
              v-if="hasActiveFilters"
              variant="ghost"
              color="error"
              size="sm"
              block
              @click="clearFilters"
            >
              {{ t('category.clearFilters', 'Clear All Filters') }}
            </UButton>
          </div>
        </aside>

        <!-- Product grid -->
        <div class="flex-1">
          <!-- Toolbar -->
          <div class="flex items-center justify-between mb-6 flex-wrap gap-4">
            <p class="text-sm text-gray-500">
              {{ t('category.showingResults', '{total} products found', { total: meta?.total || 0 }) }}
            </p>

            <div class="flex items-center gap-3">
              <USelect
                v-model="sortBy"
                :items="sortOptions"
                size="sm"
                class="w-44"
                @update:model-value="applyFilters"
              />
            </div>
          </div>

          <!-- Products -->
          <div v-if="products.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProductCard
              v-for="p in products"
              :key="p.id"
              :product="p"
            />
          </div>

          <!-- Empty state -->
          <div v-else class="text-center py-20">
            <UIcon name="i-heroicons-shopping-bag" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {{ t('category.noProducts', 'No products found') }}
            </h3>
            <p class="text-gray-500 text-sm">{{ t('category.noProductsDesc', 'Try adjusting your filters.') }}</p>
          </div>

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
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()
const route = useRoute()
const router = useRouter()
const slug = computed(() => route.params.slug as string)

interface CategoryDetail {
  id: number
  name: string
  slug: string
  description: string | null
  image: string | null
  parent: { id: number; name: string; slug: string } | null
  children: Array<{ id: number; name: string; slug: string }>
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

interface ManufacturerItem {
  id: number
  name: string
}

// Category info
const { data: catData, pending } = await useApi<CategoryDetail>(`/api/catalog/categories/by-slug/${slug.value}`)
const category = computed(() => catData.value?.data || null)

// SEO
useSeoMeta({
  title: () => category.value?.name || t('category.title', 'Category'),
  description: () => category.value?.description || '',
})

// Filters
const showFilters = ref(false)
const currentPage = ref(Number(route.query.page) || 1)
const sortBy = ref(route.query.sort as string || 'default')

const filters = reactive({
  priceMin: undefined as number | undefined,
  priceMax: undefined as number | undefined,
  manufacturers: [] as number[],
})

const sortOptions = [
  { label: t('category.sortDefault', 'Default'), value: 'default' },
  { label: t('category.sortNameAZ', 'Name (A-Z)'), value: 'name_asc' },
  { label: t('category.sortNameZA', 'Name (Z-A)'), value: 'name_desc' },
  { label: t('category.sortPriceLow', 'Price (Low to High)'), value: 'price_asc' },
  { label: t('category.sortPriceHigh', 'Price (High to Low)'), value: 'price_desc' },
  { label: t('category.sortNewest', 'Newest'), value: 'newest' },
  { label: t('category.sortPopular', 'Popular'), value: 'popular' },
]

const hasActiveFilters = computed(() =>
  filters.priceMin !== undefined ||
  filters.priceMax !== undefined ||
  filters.manufacturers.length > 0,
)

// Product list
const queryParams = computed(() => ({
  categorySlug: slug.value,
  page: currentPage.value,
  limit: 12,
  sort: sortBy.value,
  ...(filters.priceMin !== undefined && { priceMin: filters.priceMin }),
  ...(filters.priceMax !== undefined && { priceMax: filters.priceMax }),
  ...(filters.manufacturers.length > 0 && { manufacturers: filters.manufacturers.join(',') }),
}))

const { data: productsData } = await useApi<ProductItem[]>('/api/catalog/products', {
  query: queryParams,
  key: `category-products-${slug.value}`,
  watch: [queryParams],
})

const products = computed(() => productsData.value?.data || [])
const meta = computed(() => (productsData.value as any)?.meta || null)

// Available manufacturers for filter
const { data: mfrData } = await useApi<ManufacturerItem[]>('/api/catalog/manufacturers', {
  query: { categorySlug: slug.value },
  key: `category-mfrs-${slug.value}`,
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
