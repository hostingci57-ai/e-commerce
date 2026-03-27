<template>
  <div class="flex items-center gap-2 flex-wrap">
    <!-- Special (discounted) price -->
    <template v-if="hasDiscount">
      <span class="text-base font-bold text-primary">
        {{ formattedSpecialPrice }}
      </span>
      <span class="text-sm text-gray-400 line-through">
        {{ formattedPrice }}
      </span>
    </template>

    <!-- Regular price -->
    <template v-else>
      <span class="text-base font-bold text-gray-900 dark:text-white">
        {{ formattedPrice }}
      </span>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  price: number
  specialPrice?: number
  currencyCode?: string
}>(), {
  currencyCode: 'TRY',
})

const hasDiscount = computed(() =>
  props.specialPrice !== undefined && props.specialPrice > 0 && props.specialPrice < props.price,
)

function formatCurrency(amount: number): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: props.currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    // Fallback if currency code is invalid
    return `${amount.toFixed(2)} ${props.currencyCode}`
  }
}

const formattedPrice = computed(() => formatCurrency(props.price))
const formattedSpecialPrice = computed(() =>
  props.specialPrice !== undefined ? formatCurrency(props.specialPrice) : '',
)
</script>
