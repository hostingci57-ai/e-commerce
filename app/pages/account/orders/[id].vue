<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Breadcrumb -->
    <nav class="mb-6 text-sm text-gray-500">
      <ol class="flex items-center gap-1.5">
        <li><NuxtLink :to="localePath('/account')" class="hover:text-primary-600">{{ t('account.title', 'My Account') }}</NuxtLink></li>
        <li>/</li>
        <li><NuxtLink :to="localePath('/account/orders')" class="hover:text-primary-600">{{ t('orders.title', 'Orders') }}</NuxtLink></li>
        <li>/</li>
        <li class="text-gray-900 dark:text-white font-medium">#{{ orderId }}</li>
      </ol>
    </nav>

    <!-- Loading -->
    <div v-if="pending" class="animate-pulse space-y-6">
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-8 w-1/3" />
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div v-for="i in 3" :key="i" class="bg-gray-200 dark:bg-gray-800 rounded-xl h-40" />
      </div>
    </div>

    <template v-else-if="order">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
            {{ t('orders.orderDetail', 'Order #{id}', { id: orderId }) }}
          </h1>
          <p class="text-sm text-gray-500 mt-1">
            {{ t('orders.placedOn', 'Placed on {date}', { date: formatDate(order.createdAt) }) }}
          </p>
        </div>
        <UBadge :color="getOrderStatusColor(order.status)" variant="subtle" size="lg">
          {{ order.status }}
        </UBadge>
      </div>

      <!-- Info cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <!-- Billing address -->
        <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
          <h3 class="font-semibold text-gray-900 dark:text-white mb-3 text-sm">
            {{ t('orders.billingAddress', 'Billing Address') }}
          </h3>
          <div class="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <p>{{ order.paymentFirstName }} {{ order.paymentLastName }}</p>
            <p>{{ order.paymentAddress1 }}</p>
            <p>{{ order.paymentCity }}, {{ order.paymentPostcode }}</p>
            <p>{{ order.paymentCountry }}</p>
          </div>
        </div>

        <!-- Shipping address -->
        <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
          <h3 class="font-semibold text-gray-900 dark:text-white mb-3 text-sm">
            {{ t('orders.shippingAddress', 'Shipping Address') }}
          </h3>
          <div class="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <p>{{ order.shippingFirstName }} {{ order.shippingLastName }}</p>
            <p>{{ order.shippingAddress1 }}</p>
            <p>{{ order.shippingCity }}, {{ order.shippingPostcode }}</p>
            <p>{{ order.shippingCountry }}</p>
          </div>
        </div>

        <!-- Payment & Shipping -->
        <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
          <h3 class="font-semibold text-gray-900 dark:text-white mb-3 text-sm">
            {{ t('orders.details', 'Details') }}
          </h3>
          <div class="text-sm text-gray-600 dark:text-gray-400 space-y-2">
            <div>
              <p class="text-xs text-gray-400">{{ t('orders.paymentMethod', 'Payment') }}</p>
              <p>{{ order.paymentMethod || '-' }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-400">{{ t('orders.shippingMethod', 'Shipping') }}</p>
              <p>{{ order.shippingMethod || '-' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Order products -->
      <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden mb-8">
        <div class="p-4 border-b border-gray-200 dark:border-gray-800">
          <h3 class="font-semibold text-gray-900 dark:text-white">
            {{ t('orders.products', 'Products') }}
          </h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-200 dark:border-gray-800">
                <th class="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">{{ t('orders.product', 'Product') }}</th>
                <th class="text-center py-3 px-4 text-xs font-medium text-gray-500 uppercase w-20">{{ t('orders.qty', 'Qty') }}</th>
                <th class="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase w-28">{{ t('orders.price', 'Price') }}</th>
                <th class="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase w-28">{{ t('orders.total', 'Total') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in order.products"
                :key="item.id"
                class="border-b border-gray-100 dark:border-gray-800/50 last:border-0"
              >
                <td class="py-3 px-4">
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ item.name }}</p>
                  <p v-if="item.model" class="text-xs text-gray-500">{{ item.model }}</p>
                  <div v-if="item.options && item.options.length > 0" class="text-xs text-gray-500 mt-1">
                    <span v-for="(opt, idx) in item.options" :key="idx">
                      {{ opt.name }}: {{ opt.value }}<span v-if="idx < item.options.length - 1">, </span>
                    </span>
                  </div>
                </td>
                <td class="py-3 px-4 text-center text-sm text-gray-600 dark:text-gray-400">
                  {{ item.quantity }}
                </td>
                <td class="py-3 px-4 text-right text-sm text-gray-600 dark:text-gray-400">
                  {{ formatPrice(item.price) }}
                </td>
                <td class="py-3 px-4 text-right text-sm font-medium text-gray-900 dark:text-white">
                  {{ formatPrice(item.total) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Totals -->
        <div class="border-t border-gray-200 dark:border-gray-800 p-4">
          <div class="flex flex-col items-end space-y-2">
            <div v-for="totalLine in order.totals" :key="totalLine.code" class="flex justify-between w-full max-w-xs text-sm">
              <span class="text-gray-500">{{ totalLine.title }}</span>
              <span :class="totalLine.code === 'total' ? 'font-bold text-lg text-gray-900 dark:text-white' : 'text-gray-900 dark:text-white'">
                {{ formatPrice(totalLine.value) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Order history / timeline -->
      <div v-if="order.history && order.history.length > 0" class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
        <h3 class="font-semibold text-gray-900 dark:text-white mb-4">
          {{ t('orders.history', 'Order History') }}
        </h3>
        <div class="space-y-4">
          <div
            v-for="event in order.history"
            :key="event.id"
            class="flex gap-3"
          >
            <div class="flex flex-col items-center">
              <div class="w-3 h-3 rounded-full bg-primary-500" />
              <div class="w-0.5 flex-1 bg-gray-200 dark:bg-gray-800 mt-1" />
            </div>
            <div class="pb-4">
              <p class="text-sm font-medium text-gray-900 dark:text-white">{{ event.status }}</p>
              <p v-if="event.comment" class="text-sm text-gray-500 mt-0.5">{{ event.comment }}</p>
              <p class="text-xs text-gray-400 mt-1">{{ formatDateTime(event.createdAt) }}</p>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Not found -->
    <div v-else class="text-center py-20">
      <UIcon name="i-heroicons-exclamation-circle" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {{ t('orders.notFound', 'Order not found') }}
      </h2>
      <UButton :to="localePath('/account/orders')" variant="outline" class="mt-4">
        {{ t('orders.backToOrders', 'Back to Orders') }}
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront', middleware: ['auth'] })

const { t, localePath } = useI18n()
const route = useRoute()
const orderId = computed(() => route.params.id as string)

useSeoMeta({
  title: () => t('orders.orderDetail', 'Order #{id}', { id: orderId.value }),
})

interface OrderProduct {
  id: number
  name: string
  model: string | null
  quantity: number
  price: number
  total: number
  options: Array<{ name: string; value: string }>
}

interface OrderTotal {
  code: string
  title: string
  value: number
  sortOrder: number
}

interface OrderHistory {
  id: number
  status: string
  comment: string | null
  createdAt: string
}

interface OrderDetail {
  id: number
  status: string
  paymentFirstName: string | null
  paymentLastName: string | null
  paymentAddress1: string | null
  paymentCity: string | null
  paymentPostcode: string | null
  paymentCountry: string | null
  paymentMethod: string | null
  shippingFirstName: string | null
  shippingLastName: string | null
  shippingAddress1: string | null
  shippingCity: string | null
  shippingPostcode: string | null
  shippingCountry: string | null
  shippingMethod: string | null
  total: number
  createdAt: string
  products: OrderProduct[]
  totals: OrderTotal[]
  history: OrderHistory[]
}

const { data: orderData, pending } = await useApi<OrderDetail>(`/api/account/orders/${orderId.value}`)
const order = computed(() => orderData.value?.data || null)

function getOrderStatusColor(status: string): 'success' | 'warning' | 'error' | 'info' | 'neutral' {
  const map: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
    completed: 'success',
    delivered: 'success',
    processing: 'info',
    shipped: 'info',
    pending: 'warning',
    cancelled: 'error',
    refunded: 'error',
  }
  return map[status.toLowerCase()] || 'neutral'
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString()
}

function formatDateTime(date: string): string {
  return new Date(date).toLocaleString()
}
</script>
