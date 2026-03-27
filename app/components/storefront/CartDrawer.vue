<template>
  <USlideover
    v-model:open="isOpen"
    side="right"
    :title="t('storefront.cart.title', 'Shopping Cart')"
  >
    <template #body>
      <div class="flex flex-col h-full">
        <!-- Empty cart -->
        <div v-if="cartStore.isEmpty" class="flex-1 flex flex-col items-center justify-center text-center p-8">
          <UIcon name="i-heroicons-shopping-bag" class="text-5xl text-gray-300 dark:text-gray-600 mb-4" />
          <p class="text-gray-500 dark:text-gray-400 mb-4">{{ t('storefront.cart.empty', 'Your cart is empty') }}</p>
          <UButton
            :label="t('storefront.cart.start_shopping', 'Start Shopping')"
            @click="isOpen = false"
          />
        </div>

        <!-- Cart items -->
        <div v-else class="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
          <div
            v-for="item in cartStore.items"
            :key="item.id"
            class="p-4 flex gap-3"
          >
            <!-- Item image -->
            <div class="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.name"
                class="w-full h-full object-cover"
              >
              <div v-else class="w-full h-full flex items-center justify-center">
                <UIcon name="i-heroicons-photo" class="text-gray-300" />
              </div>
            </div>

            <!-- Item details -->
            <div class="flex-1 min-w-0">
              <NuxtLink
                v-if="item.slug"
                :to="localePath(`/product/${item.slug}`)"
                class="text-sm font-medium text-gray-900 dark:text-white line-clamp-1 hover:text-primary"
                @click="isOpen = false"
              >
                {{ item.name }}
              </NuxtLink>
              <p v-else class="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">
                {{ item.name }}
              </p>

              <p class="text-sm text-primary font-semibold mt-1">
                {{ formatPrice((item.price ?? 0) * item.quantity) }}
              </p>

              <!-- Quantity controls -->
              <div class="flex items-center gap-2 mt-2">
                <UButton
                  icon="i-heroicons-minus"
                  size="xs"
                  variant="outline"
                  color="neutral"
                  :disabled="item.quantity <= 1"
                  @click="cartStore.updateQuantity(item.id, item.quantity - 1)"
                />
                <span class="text-sm w-8 text-center">{{ item.quantity }}</span>
                <UButton
                  icon="i-heroicons-plus"
                  size="xs"
                  variant="outline"
                  color="neutral"
                  @click="cartStore.updateQuantity(item.id, item.quantity + 1)"
                />
              </div>
            </div>

            <!-- Remove button -->
            <UButton
              icon="i-heroicons-x-mark"
              variant="ghost"
              color="neutral"
              size="xs"
              class="shrink-0 self-start"
              @click="cartStore.removeItem(item.id)"
            />
          </div>
        </div>

        <!-- Cart footer -->
        <div v-if="!cartStore.isEmpty" class="border-t border-gray-200 dark:border-gray-800 p-4 space-y-3">
          <!-- Subtotal -->
          <div class="flex items-center justify-between">
            <span class="text-sm text-gray-500">{{ t('storefront.cart.subtotal', 'Subtotal') }}</span>
            <span class="text-lg font-bold text-gray-900 dark:text-white">
              {{ formatPrice(cartStore.subtotal) }}
            </span>
          </div>

          <!-- Actions -->
          <div class="space-y-2">
            <UButton
              block
              :label="t('storefront.cart.checkout', 'Checkout')"
              @click="goToCheckout"
            />
            <UButton
              block
              variant="outline"
              :label="t('storefront.cart.view_cart', 'View Cart')"
              @click="goToCart"
            />
          </div>
        </div>
      </div>
    </template>
  </USlideover>
</template>

<script setup lang="ts">
const isOpen = defineModel<boolean>('open', { default: false })

const { t, localePath } = useI18n()
const cartStore = useCartStore()

const currencyCode = useCookie<string>('currency', { default: () => 'TRY' })

function formatPrice(amount: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: currencyCode.value,
  }).format(amount)
}

function goToCheckout() {
  isOpen.value = false
  navigateTo(localePath('/checkout'))
}

function goToCart() {
  isOpen.value = false
  navigateTo(localePath('/cart'))
}
</script>
