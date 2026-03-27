<template>
  <div class="group h-full flex flex-col">
    <!-- Clean image, no border or shadow -->
    <NuxtLink :to="localePath(`/product/${product.slug}`)" class="block relative aspect-square overflow-hidden bg-gray-50 dark:bg-gray-900 mb-3">
      <img
        v-if="product.image"
        :src="product.image"
        :alt="product.name"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        loading="lazy"
      >
      <div v-else class="w-full h-full flex items-center justify-center">
        <UIcon name="i-heroicons-photo" class="text-4xl text-gray-200" />
      </div>

      <!-- Wishlist — minimal, only on hover -->
      <UButton
        :icon="isFavorite ? 'i-heroicons-heart-solid' : 'i-heroicons-heart'"
        variant="ghost"
        :color="isFavorite ? 'error' : 'neutral'"
        size="xs"
        class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
        @click.prevent="toggleFavorite"
      />
    </NuxtLink>

    <!-- Minimal info: just name + price -->
    <NuxtLink :to="localePath(`/product/${product.slug}`)" class="block flex-1">
      <h3 class="text-sm line-clamp-1 mb-1 transition-colors hover:opacity-70" :style="{ color: 'var(--theme-text)' }">
        {{ product.name }}
      </h3>
    </NuxtLink>

    <p class="text-sm font-medium" :style="{ color: 'var(--theme-text)' }">
      <span v-if="product.specialPrice && product.specialPrice < product.price">
        <span class="line-through text-gray-400 mr-1">{{ formatPrice(product.price) }}</span>
        <span>{{ formatPrice(product.specialPrice) }}</span>
      </span>
      <span v-else>{{ formatPrice(product.price) }}</span>
    </p>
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

const { localePath } = useI18n()

const isFavorite = ref(false)

function formatPrice(price: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: props.currencyCode }).format(price)
}

function toggleFavorite() {
  isFavorite.value = !isFavorite.value
}
</script>
