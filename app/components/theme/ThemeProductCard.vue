<template>
  <component :is="cardComponent" :product="product" :currency-code="currencyCode" />
</template>

<script setup lang="ts">
import ProductCardStandard from './product-cards/ProductCardStandard.vue'
import ProductCardOverlay from './product-cards/ProductCardOverlay.vue'
import ProductCardMinimal from './product-cards/ProductCardMinimal.vue'
import ProductCardBordered from './product-cards/ProductCardBordered.vue'

interface ProductCardData {
  id: number
  name: string
  slug: string
  image: string | null
  price: number
  specialPrice?: number
  manufacturer?: string
}

withDefaults(defineProps<{
  product: ProductCardData
  currencyCode?: string
}>(), {
  currencyCode: 'TRY',
})

const { productCardStyle } = useTheme()

const cardComponent = computed(() => {
  switch (productCardStyle.value) {
    case 'overlay': return ProductCardOverlay
    case 'minimal': return ProductCardMinimal
    case 'bordered': return ProductCardBordered
    case 'standard':
    default: return ProductCardStandard
  }
})
</script>
