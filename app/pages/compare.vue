<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
      {{ t('compare.title', 'Compare Products') }}
    </h1>

    <!-- Loading -->
    <div v-if="loading" class="animate-pulse">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="i in 3" :key="i">
          <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-3 w-3/4" />
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="products.length === 0" class="text-center py-20">
      <UIcon name="i-heroicons-arrows-right-left" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {{ t('compare.empty', 'No products to compare') }}
      </h2>
      <p class="text-gray-500 mb-6">
        {{ t('compare.emptyDesc', 'Add products to compare by clicking the compare button on product pages.') }}
      </p>
      <UButton :to="localePath('/')" variant="outline">
        {{ t('common.backToHome', 'Back to Home') }}
      </UButton>
    </div>

    <!-- Compare table -->
    <div v-else class="overflow-x-auto">
      <table class="w-full min-w-[600px]">
        <!-- Product images & info -->
        <thead>
          <tr>
            <th class="w-40 p-3 text-left text-sm font-medium text-gray-500" />
            <th
              v-for="product in products"
              :key="product.id"
              class="p-3 text-center align-top"
            >
              <div class="relative">
                <button
                  class="absolute -top-1 -right-1 z-10"
                  @click="removeFromCompare(product.id)"
                >
                  <UIcon name="i-heroicons-x-circle-solid" class="w-5 h-5 text-gray-400 hover:text-red-500" />
                </button>
                <NuxtLink :to="localePath(`/product/${product.slug}`)">
                  <div class="bg-gray-100 dark:bg-gray-800 rounded-xl aspect-square mb-3 overflow-hidden">
                    <img
                      v-if="product.image"
                      :src="product.image"
                      :alt="product.name"
                      class="w-full h-full object-contain"
                    >
                  </div>
                  <h3 class="text-sm font-medium text-gray-900 dark:text-white hover:text-primary-600 line-clamp-2">
                    {{ product.name }}
                  </h3>
                </NuxtLink>
              </div>
            </th>
          </tr>
        </thead>

        <tbody>
          <!-- Price -->
          <tr class="border-t border-gray-200 dark:border-gray-800">
            <td class="p-3 text-sm font-medium text-gray-500">{{ t('compare.price', 'Price') }}</td>
            <td
              v-for="product in products"
              :key="product.id"
              class="p-3 text-center"
            >
              <span v-if="product.specialPrice && product.specialPrice < product.price" class="space-x-2">
                <span class="text-red-600 font-bold">{{ formatPrice(product.specialPrice) }}</span>
                <span class="text-gray-400 line-through text-sm">{{ formatPrice(product.price) }}</span>
              </span>
              <span v-else class="font-bold text-gray-900 dark:text-white">{{ formatPrice(product.price) }}</span>
            </td>
          </tr>

          <!-- Brand -->
          <tr class="border-t border-gray-100 dark:border-gray-800/50">
            <td class="p-3 text-sm font-medium text-gray-500">{{ t('compare.brand', 'Brand') }}</td>
            <td
              v-for="product in products"
              :key="product.id"
              class="p-3 text-center text-sm text-gray-700 dark:text-gray-300"
            >
              {{ product.manufacturer || '-' }}
            </td>
          </tr>

          <!-- Stock -->
          <tr class="border-t border-gray-100 dark:border-gray-800/50">
            <td class="p-3 text-sm font-medium text-gray-500">{{ t('compare.availability', 'Availability') }}</td>
            <td
              v-for="product in products"
              :key="product.id"
              class="p-3 text-center"
            >
              <UBadge
                :color="product.inStock ? 'success' : 'error'"
                variant="subtle"
                size="xs"
              >
                {{ product.inStock ? t('product.inStock', 'In Stock') : t('product.outOfStock', 'Out of Stock') }}
              </UBadge>
            </td>
          </tr>

          <!-- Rating -->
          <tr class="border-t border-gray-100 dark:border-gray-800/50">
            <td class="p-3 text-sm font-medium text-gray-500">{{ t('compare.rating', 'Rating') }}</td>
            <td
              v-for="product in products"
              :key="product.id"
              class="p-3 text-center"
            >
              <div class="flex items-center justify-center gap-1">
                <UIcon
                  v-for="star in 5"
                  :key="star"
                  :name="star <= (product.rating || 0) ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
                  :class="star <= (product.rating || 0) ? 'text-yellow-400' : 'text-gray-300'"
                  class="w-3 h-3"
                />
                <span class="text-xs text-gray-500 ml-1">({{ product.reviewCount || 0 }})</span>
              </div>
            </td>
          </tr>

          <!-- Model -->
          <tr class="border-t border-gray-100 dark:border-gray-800/50">
            <td class="p-3 text-sm font-medium text-gray-500">{{ t('compare.model', 'Model') }}</td>
            <td
              v-for="product in products"
              :key="product.id"
              class="p-3 text-center text-sm text-gray-700 dark:text-gray-300"
            >
              {{ product.model || '-' }}
            </td>
          </tr>

          <!-- Attributes -->
          <tr
            v-for="attr in allAttributes"
            :key="attr"
            class="border-t border-gray-100 dark:border-gray-800/50"
          >
            <td class="p-3 text-sm font-medium text-gray-500">{{ attr }}</td>
            <td
              v-for="product in products"
              :key="product.id"
              class="p-3 text-center text-sm text-gray-700 dark:text-gray-300"
            >
              {{ getAttributeValue(product, attr) || '-' }}
            </td>
          </tr>

          <!-- Add to cart -->
          <tr class="border-t border-gray-200 dark:border-gray-800">
            <td class="p-3" />
            <td
              v-for="product in products"
              :key="product.id"
              class="p-3 text-center"
            >
              <UButton
                size="sm"
                :disabled="!product.inStock"
                @click="handleAddToCart(product.id)"
              >
                {{ t('product.addToCart', 'Add to Cart') }}
              </UButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()
const cartStore = useCartStore()

useSeoMeta({
  title: () => t('compare.title', 'Compare Products'),
})

interface CompareProduct {
  id: number
  name: string
  slug: string
  image: string | null
  price: number
  specialPrice: number | null
  model: string | null
  manufacturer: string | null
  inStock: boolean
  rating: number
  reviewCount: number
  attributes: Record<string, string>
}

const loading = ref(false)
const products = ref<CompareProduct[]>([])

// Load compare products from localStorage
onMounted(async () => {
  const stored = localStorage.getItem('compare_products')
  if (!stored) return

  const ids: number[] = JSON.parse(stored)
  if (ids.length === 0) return

  loading.value = true
  try {
    const res = await $fetch<{ success: boolean; data: CompareProduct[] }>('/api/catalog/products', {
      params: { ids: ids.join(','), compare: true },
    })
    if (res.success) {
      products.value = res.data
    }
  } catch (err) {
    console.error('[compare] Failed to load products:', err)
  } finally {
    loading.value = false
  }
})

// All unique attribute names across all products
const allAttributes = computed(() => {
  const attrs = new Set<string>()
  products.value.forEach(p => {
    if (p.attributes) {
      Object.keys(p.attributes).forEach(key => attrs.add(key))
    }
  })
  return Array.from(attrs)
})

function getAttributeValue(product: CompareProduct, attrName: string): string | null {
  return product.attributes?.[attrName] || null
}

function removeFromCompare(productId: number) {
  products.value = products.value.filter(p => p.id !== productId)
  const ids = products.value.map(p => p.id)
  localStorage.setItem('compare_products', JSON.stringify(ids))
}

async function handleAddToCart(productId: number) {
  await cartStore.addItem(productId, 1)
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)
}
</script>
