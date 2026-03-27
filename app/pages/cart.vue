<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
      {{ t('cart.title', 'Shopping Cart') }}
    </h1>

    <!-- Loading -->
    <div v-if="cartStore.loading && cartStore.isEmpty" class="animate-pulse space-y-4">
      <div v-for="i in 3" :key="i" class="flex gap-4 p-4 bg-gray-100 dark:bg-gray-900 rounded-xl">
        <div class="bg-gray-200 dark:bg-gray-800 rounded w-20 h-20" />
        <div class="flex-1 space-y-2">
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-1/2" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-1/4" />
        </div>
      </div>
    </div>

    <!-- Empty cart -->
    <div v-else-if="cartStore.isEmpty" class="text-center py-20">
      <UIcon name="i-heroicons-shopping-cart" class="w-20 h-20 text-gray-300 mx-auto mb-4" />
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {{ t('cart.empty', 'Your cart is empty') }}
      </h2>
      <p class="text-gray-500 mb-6">
        {{ t('cart.emptyDesc', 'Looks like you haven\'t added any products yet.') }}
      </p>
      <UButton :to="localePath('/')" size="lg">
        {{ t('cart.continueShopping', 'Continue Shopping') }}
      </UButton>
    </div>

    <!-- Cart content -->
    <div v-else class="flex flex-col lg:flex-row gap-8">
      <!-- Cart items -->
      <div class="flex-1">
        <!-- Desktop table -->
        <div class="hidden md:block">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-200 dark:border-gray-800">
                <th class="text-left py-3 text-sm font-medium text-gray-500">{{ t('cart.product', 'Product') }}</th>
                <th class="text-center py-3 text-sm font-medium text-gray-500 w-32">{{ t('cart.price', 'Price') }}</th>
                <th class="text-center py-3 text-sm font-medium text-gray-500 w-36">{{ t('cart.quantity', 'Quantity') }}</th>
                <th class="text-right py-3 text-sm font-medium text-gray-500 w-32">{{ t('cart.total', 'Total') }}</th>
                <th class="w-12" />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in cartStore.items"
                :key="item.id"
                class="border-b border-gray-100 dark:border-gray-800/50"
              >
                <!-- Product -->
                <td class="py-4">
                  <div class="flex items-center gap-4">
                    <div class="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        v-if="item.image"
                        :src="item.image"
                        :alt="item.name"
                        class="w-full h-full object-cover"
                      >
                    </div>
                    <div>
                      <NuxtLink
                        :to="localePath(`/product/${item.slug}`)"
                        class="font-medium text-gray-900 dark:text-white hover:text-primary-600 text-sm"
                      >
                        {{ item.name }}
                      </NuxtLink>
                      <div v-if="item.options && item.options.length > 0" class="text-xs text-gray-500 mt-1">
                        <span v-for="(opt, idx) in item.options" :key="idx">
                          {{ opt.name }}: {{ opt.value }}
                          <span v-if="idx < item.options.length - 1">, </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </td>

                <!-- Price -->
                <td class="py-4 text-center text-sm text-gray-900 dark:text-white">
                  {{ formatPrice(item.price ?? 0) }}
                </td>

                <!-- Quantity -->
                <td class="py-4">
                  <div class="flex items-center justify-center border border-gray-300 dark:border-gray-700 rounded-lg w-28 mx-auto">
                    <button
                      class="px-2 py-1 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-l-lg"
                      @click="cartStore.updateQuantity(item.id, item.quantity - 1)"
                    >
                      <UIcon name="i-heroicons-minus" class="w-3 h-3" />
                    </button>
                    <input
                      :value="item.quantity"
                      type="number"
                      min="1"
                      class="w-10 text-center border-0 bg-transparent text-sm text-gray-900 dark:text-white focus:ring-0 p-0"
                      @change="cartStore.updateQuantity(item.id, Number(($event.target as HTMLInputElement).value))"
                    >
                    <button
                      class="px-2 py-1 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-r-lg"
                      @click="cartStore.updateQuantity(item.id, item.quantity + 1)"
                    >
                      <UIcon name="i-heroicons-plus" class="w-3 h-3" />
                    </button>
                  </div>
                </td>

                <!-- Total -->
                <td class="py-4 text-right text-sm font-medium text-gray-900 dark:text-white">
                  {{ formatPrice((item.price ?? 0) * item.quantity) }}
                </td>

                <!-- Remove -->
                <td class="py-4 text-right">
                  <UButton
                    icon="i-heroicons-trash"
                    variant="ghost"
                    color="error"
                    size="xs"
                    @click="cartStore.removeItem(item.id)"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile cards -->
        <div class="md:hidden space-y-4">
          <div
            v-for="item in cartStore.items"
            :key="item.id"
            class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4"
          >
            <div class="flex gap-4">
              <div class="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  v-if="item.image"
                  :src="item.image"
                  :alt="item.name"
                  class="w-full h-full object-cover"
                >
              </div>
              <div class="flex-1 min-w-0">
                <NuxtLink
                  :to="localePath(`/product/${item.slug}`)"
                  class="font-medium text-gray-900 dark:text-white text-sm hover:text-primary-600 line-clamp-2"
                >
                  {{ item.name }}
                </NuxtLink>
                <p class="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                  {{ formatPrice(item.price ?? 0) }}
                </p>
              </div>
              <UButton
                icon="i-heroicons-trash"
                variant="ghost"
                color="error"
                size="xs"
                @click="cartStore.removeItem(item.id)"
              />
            </div>

            <div class="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <div class="flex items-center border border-gray-300 dark:border-gray-700 rounded-lg">
                <button
                  class="px-2 py-1 text-gray-600"
                  @click="cartStore.updateQuantity(item.id, item.quantity - 1)"
                >
                  <UIcon name="i-heroicons-minus" class="w-3 h-3" />
                </button>
                <span class="px-3 text-sm">{{ item.quantity }}</span>
                <button
                  class="px-2 py-1 text-gray-600"
                  @click="cartStore.updateQuantity(item.id, item.quantity + 1)"
                >
                  <UIcon name="i-heroicons-plus" class="w-3 h-3" />
                </button>
              </div>
              <span class="font-semibold text-gray-900 dark:text-white">
                {{ formatPrice((item.price ?? 0) * item.quantity) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Continue shopping -->
        <div class="mt-6">
          <UButton :to="localePath('/')" variant="ghost" icon="i-heroicons-arrow-left">
            {{ t('cart.continueShopping', 'Continue Shopping') }}
          </UButton>
        </div>
      </div>

      <!-- Order summary -->
      <div class="w-full lg:w-96">
        <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 sticky top-24">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {{ t('cart.orderSummary', 'Order Summary') }}
          </h2>

          <!-- Coupon -->
          <div class="mb-4">
            <div class="flex gap-2">
              <UInput
                v-model="couponInput"
                :placeholder="t('cart.couponCode', 'Coupon code')"
                size="sm"
                class="flex-1"
              />
              <UButton
                size="sm"
                variant="outline"
                :loading="applyingCoupon"
                @click="handleApplyCoupon"
              >
                {{ t('cart.apply', 'Apply') }}
              </UButton>
            </div>
            <p v-if="couponError" class="text-xs text-red-500 mt-1">{{ couponError }}</p>
            <div v-if="cartStore.couponCode" class="flex items-center gap-2 mt-2">
              <UBadge color="success" variant="subtle" size="sm">
                {{ cartStore.couponCode }}
              </UBadge>
              <button class="text-xs text-red-500 hover:underline" @click="cartStore.removeCoupon()">
                {{ t('cart.removeCoupon', 'Remove') }}
              </button>
            </div>
          </div>

          <!-- Totals -->
          <div class="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-4">
            <div class="flex justify-between text-sm">
              <span class="text-gray-500">{{ t('cart.subtotal', 'Subtotal') }}</span>
              <span class="text-gray-900 dark:text-white">{{ formatPrice(cartStore.subtotal) }}</span>
            </div>

            <div class="flex justify-between text-sm">
              <span class="text-gray-500">{{ t('cart.shipping', 'Shipping') }}</span>
              <span class="text-gray-500 text-xs">{{ t('cart.calculatedAtCheckout', 'Calculated at checkout') }}</span>
            </div>

            <div class="border-t border-gray-200 dark:border-gray-800 pt-3">
              <div class="flex justify-between">
                <span class="text-lg font-semibold text-gray-900 dark:text-white">{{ t('cart.total', 'Total') }}</span>
                <span class="text-lg font-bold text-gray-900 dark:text-white">{{ formatPrice(cartStore.subtotal) }}</span>
              </div>
            </div>
          </div>

          <!-- Checkout button -->
          <UButton
            :to="localePath('/checkout')"
            block
            size="lg"
            class="mt-6"
          >
            {{ t('cart.proceedToCheckout', 'Proceed to Checkout') }}
          </UButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()
const cartStore = useCartStore()

useSeoMeta({
  title: () => t('cart.title', 'Shopping Cart'),
})

// Fetch cart
onMounted(() => {
  cartStore.fetchCart()
})

// Coupon
const couponInput = ref('')
const couponError = ref<string | null>(null)
const applyingCoupon = ref(false)

async function handleApplyCoupon() {
  if (!couponInput.value.trim()) return
  applyingCoupon.value = true
  couponError.value = null
  try {
    const success = await cartStore.applyCoupon(couponInput.value.trim())
    if (!success) {
      couponError.value = t('cart.invalidCoupon', 'Invalid or expired coupon code')
    } else {
      couponInput.value = ''
    }
  } catch {
    couponError.value = t('cart.couponError', 'Failed to apply coupon')
  } finally {
    applyingCoupon.value = false
  }
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)
}
</script>
