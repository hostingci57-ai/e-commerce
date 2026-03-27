<template>
  <div>
    <!-- Hero Banner -->
    <section v-if="banners && banners.length > 0" class="relative">
      <div class="relative overflow-hidden bg-gray-100 dark:bg-gray-900">
        <div
          v-for="(banner, idx) in banners"
          :key="banner.id"
          :class="['transition-opacity duration-500', idx === activeBanner ? 'block' : 'hidden']"
        >
          <div class="relative h-[300px] sm:h-[400px] lg:h-[500px]">
            <img
              v-if="banner.image"
              :src="banner.image"
              :alt="banner.title"
              class="w-full h-full object-cover"
            >
            <div class="absolute inset-0 bg-black/30 flex items-center">
              <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <h2 class="text-2xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
                  {{ banner.title }}
                </h2>
                <p v-if="banner.description" class="text-white/90 text-sm sm:text-lg mb-6 max-w-xl">
                  {{ banner.description }}
                </p>
                <UButton
                  v-if="banner.link"
                  :to="localePath(banner.link)"
                  size="lg"
                  color="primary"
                >
                  {{ t('storefront.shopNow', 'Shop Now') }}
                </UButton>
              </div>
            </div>
          </div>
        </div>

        <!-- Banner navigation dots -->
        <div v-if="banners.length > 1" class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          <button
            v-for="(_, idx) in banners"
            :key="idx"
            :class="[
              'w-3 h-3 rounded-full transition-colors',
              idx === activeBanner ? 'bg-white' : 'bg-white/50 hover:bg-white/75',
            ]"
            @click="activeBanner = idx"
          />
        </div>
      </div>
    </section>

    <!-- Featured Categories -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {{ t('storefront.shopByCategory', 'Shop by Category') }}
      </h2>

      <div v-if="categoriesPending" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div v-for="i in 6" :key="i" class="animate-pulse">
          <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-2 w-3/4 mx-auto" />
        </div>
      </div>

      <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <NuxtLink
          v-for="cat in categories"
          :key="cat.id"
          :to="localePath(`/category/${cat.slug}`)"
          class="group text-center"
        >
          <div class="bg-gray-100 dark:bg-gray-800 rounded-xl aspect-square flex items-center justify-center overflow-hidden group-hover:ring-2 ring-primary-500 transition-all">
            <img
              v-if="cat.image"
              :src="cat.image"
              :alt="cat.name"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform"
            >
            <UIcon v-else name="i-heroicons-squares-2x2" class="w-12 h-12 text-gray-400" />
          </div>
          <p class="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-600">
            {{ cat.name }}
          </p>
        </NuxtLink>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
          {{ t('storefront.featuredProducts', 'Featured Products') }}
        </h2>
        <NuxtLink
          :to="localePath('/search?sort=popular')"
          class="text-primary-600 hover:text-primary-700 text-sm font-medium"
        >
          {{ t('storefront.viewAll', 'View All') }}
        </NuxtLink>
      </div>

      <div v-if="featuredPending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="i in 8" :key="i" class="animate-pulse">
          <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-3 w-3/4" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-2 w-1/2" />
        </div>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <ProductCard
          v-for="product in featuredProducts"
          :key="product.id"
          :product="product"
        />
      </div>
    </section>

    <!-- New Arrivals -->
    <section class="bg-gray-100 dark:bg-gray-900 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ t('storefront.newArrivals', 'New Arrivals') }}
          </h2>
          <NuxtLink
            :to="localePath('/search?sort=newest')"
            class="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            {{ t('storefront.viewAll', 'View All') }}
          </NuxtLink>
        </div>

        <div v-if="newPending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div v-for="i in 4" :key="i" class="animate-pulse">
            <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
            <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-3 w-3/4" />
            <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-2 w-1/2" />
          </div>
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <ProductCard
            v-for="product in newProducts"
            :key="product.id"
            :product="product"
          />
        </div>
      </div>
    </section>

    <!-- Special Offers -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white">
          {{ t('storefront.specialOffers', 'Special Offers') }}
        </h2>
        <NuxtLink
          :to="localePath('/search?sort=discount')"
          class="text-primary-600 hover:text-primary-700 text-sm font-medium"
        >
          {{ t('storefront.viewAll', 'View All') }}
        </NuxtLink>
      </div>

      <div v-if="specialPending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="i in 4" :key="i" class="animate-pulse">
          <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-3 w-3/4" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-2 w-1/2" />
        </div>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <ProductCard
          v-for="product in specialProducts"
          :key="product.id"
          :product="product"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()
const { tenantName } = useTenant()

useSeoMeta({
  title: () => tenantName.value || 'OpeCart',
  description: () => t('storefront.metaDescription', 'Shop the best products online'),
})

// Banner data
interface BannerItem {
  id: number
  image: string | null
  title: string
  description: string | null
  link: string | null
}

const activeBanner = ref(0)

const { data: bannerData } = await useApi<BannerItem[]>('/api/design/banners/homepage')
const banners = computed(() => bannerData.value?.data || [])

// Auto-rotate banners
let bannerInterval: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  if (banners.value.length > 1) {
    bannerInterval = setInterval(() => {
      activeBanner.value = (activeBanner.value + 1) % banners.value.length
    }, 5000)
  }
})
onUnmounted(() => {
  if (bannerInterval) clearInterval(bannerInterval)
})

// Categories
interface CategoryItem {
  id: number
  name: string
  slug: string
  image: string | null
}

const { data: catData, pending: categoriesPending } = await useApi<CategoryItem[]>('/api/catalog/categories', {
  query: { featured: true, limit: 6 },
})
const categories = computed(() => catData.value?.data || [])

// Featured products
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

const { data: featuredData, pending: featuredPending } = await useApi<ProductItem[]>('/api/catalog/products', {
  query: { featured: true, limit: 8 },
})
const featuredProducts = computed(() => featuredData.value?.data || [])

// New products
const { data: newData, pending: newPending } = await useApi<ProductItem[]>('/api/catalog/products', {
  query: { sort: 'newest', limit: 4 },
  key: 'new-products',
})
const newProducts = computed(() => newData.value?.data || [])

// Special offer products
const { data: specialData, pending: specialPending } = await useApi<ProductItem[]>('/api/catalog/products', {
  query: { special: true, limit: 4 },
  key: 'special-products',
})
const specialProducts = computed(() => specialData.value?.data || [])
</script>
