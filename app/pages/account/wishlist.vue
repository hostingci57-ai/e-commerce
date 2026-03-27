<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Breadcrumb -->
    <nav class="mb-6 text-sm text-gray-500">
      <ol class="flex items-center gap-1.5">
        <li><NuxtLink :to="localePath('/account')" class="hover:text-primary-600">{{ t('account.title', 'My Account') }}</NuxtLink></li>
        <li>/</li>
        <li class="text-gray-900 dark:text-white font-medium">{{ t('wishlist.title', 'Wishlist') }}</li>
      </ol>
    </nav>

    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
      {{ t('wishlist.title', 'My Wishlist') }}
    </h1>

    <!-- Loading -->
    <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div v-for="i in 4" :key="i" class="animate-pulse">
        <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
        <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-3 w-3/4" />
        <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-2 w-1/2" />
      </div>
    </div>

    <!-- Wishlist items -->
    <div v-else-if="items.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div
        v-for="item in items"
        :key="item.id"
        class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden group"
      >
        <!-- Image -->
        <div class="relative aspect-square bg-gray-100 dark:bg-gray-800 overflow-hidden">
          <NuxtLink :to="localePath(`/product/${item.slug}`)">
            <img
              v-if="item.image"
              :src="item.image"
              :alt="item.name"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform"
            >
            <div v-else class="w-full h-full flex items-center justify-center">
              <UIcon name="i-heroicons-photo" class="w-12 h-12 text-gray-400" />
            </div>
          </NuxtLink>

          <!-- Remove button -->
          <button
            class="absolute top-2 right-2 p-1.5 bg-white dark:bg-gray-900 rounded-full shadow hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
            @click="handleRemove(item.id)"
          >
            <UIcon name="i-heroicons-heart-solid" class="w-4 h-4 text-red-500" />
          </button>

          <!-- Out of stock overlay -->
          <div v-if="!item.inStock" class="absolute inset-0 bg-black/40 flex items-center justify-center">
            <UBadge color="error" variant="solid">{{ t('product.outOfStock', 'Out of Stock') }}</UBadge>
          </div>
        </div>

        <!-- Info -->
        <div class="p-4">
          <NuxtLink :to="localePath(`/product/${item.slug}`)">
            <h3 class="font-medium text-gray-900 dark:text-white text-sm line-clamp-2 hover:text-primary-600 mb-2">
              {{ item.name }}
            </h3>
          </NuxtLink>

          <!-- Price -->
          <div class="mb-3">
            <span v-if="item.specialPrice && item.specialPrice < item.price" class="space-x-2">
              <span class="font-bold text-red-600">{{ formatPrice(item.specialPrice) }}</span>
              <span class="text-gray-400 line-through text-sm">{{ formatPrice(item.price) }}</span>
            </span>
            <span v-else class="font-bold text-gray-900 dark:text-white">{{ formatPrice(item.price) }}</span>
          </div>

          <!-- Add to cart -->
          <UButton
            block
            size="sm"
            :disabled="!item.inStock"
            @click="handleAddToCart(item.productId)"
          >
            <UIcon name="i-heroicons-shopping-bag" class="w-4 h-4 mr-1" />
            {{ t('product.addToCart', 'Add to Cart') }}
          </UButton>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="text-center py-20">
      <UIcon name="i-heroicons-heart" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {{ t('wishlist.empty', 'Your wishlist is empty') }}
      </h2>
      <p class="text-gray-500 mb-6">
        {{ t('wishlist.emptyDesc', 'Save your favorite products to come back to them later.') }}
      </p>
      <UButton :to="localePath('/')" variant="outline">
        {{ t('common.backToHome', 'Back to Home') }}
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront', middleware: ['auth'] })

const { t, localePath } = useI18n()
const cartStore = useCartStore()

useSeoMeta({
  title: () => t('wishlist.title', 'My Wishlist'),
})

interface WishlistItem {
  id: number
  productId: number
  name: string
  slug: string
  image: string | null
  price: number
  specialPrice: number | null
  inStock: boolean
}

const { data: wishData, pending, refresh } = await useApi<WishlistItem[]>('/api/account/wishlist')
const items = computed(() => wishData.value?.data || [])

async function handleRemove(wishlistId: number) {
  try {
    await $fetch(`/api/account/wishlist/${wishlistId}`, { method: 'DELETE' })
    refresh()
  } catch (err) {
    console.error('[wishlist] Remove error:', err)
  }
}

async function handleAddToCart(productId: number) {
  await cartStore.addItem(productId, 1)
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)
}
</script>
