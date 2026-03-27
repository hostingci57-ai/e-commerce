<template>
  <div
    class="group h-full flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
    :style="{ borderRadius: 'var(--theme-rounded)' }"
  >
    <!-- Product Image -->
    <NuxtLink :to="localePath(`/product/${product.slug}`)" class="block relative aspect-square overflow-hidden bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <img
        v-if="product.image"
        :src="product.image"
        :alt="product.name"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        loading="lazy"
      >
      <div v-else class="w-full h-full flex items-center justify-center">
        <UIcon name="i-heroicons-photo" class="text-4xl text-gray-300" />
      </div>

      <!-- Discount badge -->
      <UBadge
        v-if="discountPercent > 0"
        color="error"
        variant="solid"
        size="sm"
        :label="`-${discountPercent}%`"
        class="absolute top-2 left-2"
      />

      <!-- Wishlist button -->
      <UButton
        :icon="isFavorite ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
        variant="ghost"
        :color="isFavorite ? 'error' : 'neutral'"
        size="sm"
        class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm"
        @click.prevent="toggleFavorite"
      />
    </NuxtLink>

    <!-- Detailed product info -->
    <div class="p-4 flex-1 flex flex-col gap-2" :style="{ backgroundColor: 'var(--theme-background)' }">
      <!-- Manufacturer -->
      <p v-if="product.manufacturer" class="text-xs text-gray-400 uppercase tracking-wider">
        {{ product.manufacturer }}
      </p>

      <!-- Name -->
      <NuxtLink :to="localePath(`/product/${product.slug}`)" class="block">
        <h3 class="text-sm font-medium line-clamp-2 hover:text-primary transition-colors" :style="{ color: 'var(--theme-text)' }">
          {{ product.name }}
        </h3>
      </NuxtLink>

      <!-- Price -->
      <PriceDisplay
        :price="product.price"
        :special-price="product.specialPrice"
        :currency-code="currencyCode"
      />

      <!-- Quick info badges -->
      <div class="flex items-center gap-2 mt-1">
        <UBadge variant="subtle" color="success" size="xs" label="In Stock" />
        <UBadge variant="subtle" color="neutral" size="xs" label="Free Shipping" />
      </div>

      <!-- Add to cart -->
      <div class="mt-auto pt-3 border-t border-gray-100 dark:border-gray-700">
        <UButton
          block
          :label="t('storefront.add_to_cart', 'Add to Cart')"
          icon="i-heroicons-shopping-cart"
          :loading="addingToCart"
          @click="handleAddToCart"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface ProductCardData {
  id: number
  name: string
  slug: string
  image: string | null
  price: number
  specialPrice?: number
  manufacturer?: string
}

const props = withDefaults(defineProps<{
  product: ProductCardData
  currencyCode?: string
}>(), {
  currencyCode: 'TRY',
})

const { t, localePath } = useI18n()
const cartStore = useCartStore()

const addingToCart = ref(false)
const isFavorite = ref(false)

const discountPercent = computed(() => {
  if (!props.product.specialPrice || props.product.specialPrice >= props.product.price) return 0
  return Math.round(((props.product.price - props.product.specialPrice) / props.product.price) * 100)
})

async function handleAddToCart() {
  addingToCart.value = true
  try {
    await cartStore.addItem(props.product.id, 1)
  } finally {
    addingToCart.value = false
  }
}

function toggleFavorite() {
  isFavorite.value = !isFavorite.value
}
</script>
