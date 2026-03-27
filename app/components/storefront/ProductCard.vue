<template>
  <UCard class="group overflow-hidden h-full">
    <!-- Product Image -->
    <template #header>
      <NuxtLink :to="localePath(`/product/${product.slug}`)" class="block relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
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
    </template>

    <!-- Product Info -->
    <div class="space-y-2">
      <NuxtLink :to="localePath(`/product/${product.slug}`)" class="block">
        <h3 class="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 hover:text-primary transition-colors">
          {{ product.name }}
        </h3>
      </NuxtLink>

      <!-- Price -->
      <PriceDisplay
        :price="product.price"
        :special-price="product.specialPrice"
        :currency-code="currencyCode"
      />
    </div>

    <!-- Add to cart -->
    <template #footer>
      <UButton
        block
        :label="t('storefront.add_to_cart', 'Add to Cart')"
        icon="i-heroicons-shopping-cart"
        :loading="addingToCart"
        @click="handleAddToCart"
      />
    </template>
  </UCard>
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
  // TODO: API call to add/remove from wishlist
}
</script>
