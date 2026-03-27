<template>
  <div class="group relative overflow-hidden h-full" :style="{ borderRadius: 'var(--theme-rounded)', boxShadow: 'var(--theme-shadow)' }">
    <!-- Full image background -->
    <NuxtLink :to="localePath(`/product/${product.slug}`)" class="block relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-800">
      <img
        v-if="product.image"
        :src="product.image"
        :alt="product.name"
        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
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
        class="absolute top-3 left-3 z-10"
      />

      <!-- Wishlist button -->
      <UButton
        :icon="isFavorite ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
        variant="ghost"
        :color="isFavorite ? 'error' : 'neutral'"
        size="sm"
        class="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 backdrop-blur-sm"
        @click.prevent="toggleFavorite"
      />

      <!-- Hover overlay with info -->
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
        <h3 class="text-white font-medium text-sm line-clamp-2 mb-1">
          {{ product.name }}
        </h3>

        <PriceDisplay
          :price="product.price"
          :special-price="product.specialPrice"
          :currency-code="currencyCode"
          class="mb-3 [&_*]:text-white"
        />

        <UButton
          block
          :label="t('storefront.add_to_cart', 'Add to Cart')"
          icon="i-heroicons-shopping-cart"
          color="white"
          :loading="addingToCart"
          @click.prevent="handleAddToCart"
        />
      </div>
    </NuxtLink>

    <!-- Minimal info visible without hover -->
    <div class="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent group-hover:opacity-0 transition-opacity pointer-events-none">
      <h3 class="text-white text-sm font-medium line-clamp-1">{{ product.name }}</h3>
      <p class="text-white/80 text-sm font-bold">
        {{ formatPrice(product.specialPrice || product.price) }}
      </p>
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

function formatPrice(price: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: props.currencyCode }).format(price)
}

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
