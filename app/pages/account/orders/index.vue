<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Breadcrumb -->
    <nav class="mb-6 text-sm text-gray-500">
      <ol class="flex items-center gap-1.5">
        <li><NuxtLink :to="localePath('/account')" class="hover:text-primary-600">{{ t('account.title', 'My Account') }}</NuxtLink></li>
        <li>/</li>
        <li class="text-gray-900 dark:text-white font-medium">{{ t('orders.title', 'Order History') }}</li>
      </ol>
    </nav>

    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
      {{ t('orders.title', 'Order History') }}
    </h1>

    <!-- Loading -->
    <div v-if="pending" class="animate-pulse space-y-3">
      <div v-for="i in 5" :key="i" class="bg-gray-100 dark:bg-gray-900 rounded-lg h-16" />
    </div>

    <!-- Orders table -->
    <div v-else-if="orders.length > 0" class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-800">
              <th class="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">{{ t('orders.orderNo', 'Order #') }}</th>
              <th class="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">{{ t('orders.date', 'Date') }}</th>
              <th class="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">{{ t('orders.status', 'Status') }}</th>
              <th class="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">{{ t('orders.items', 'Items') }}</th>
              <th class="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase">{{ t('orders.total', 'Total') }}</th>
              <th class="w-10" />
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="order in orders"
              :key="order.id"
              class="border-b border-gray-100 dark:border-gray-800/50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer"
              @click="navigateTo(localePath(`/account/orders/${order.id}`))"
            >
              <td class="py-3 px-4">
                <span class="text-sm font-medium text-primary-600">#{{ order.id }}</span>
              </td>
              <td class="py-3 px-4 text-sm text-gray-500">
                {{ formatDate(order.createdAt) }}
              </td>
              <td class="py-3 px-4">
                <UBadge :color="getOrderStatusColor(order.status)" variant="subtle" size="xs">
                  {{ order.status }}
                </UBadge>
              </td>
              <td class="py-3 px-4 text-sm text-gray-500 hidden sm:table-cell">
                {{ order.itemCount }} {{ t('orders.products', 'products') }}
              </td>
              <td class="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white text-right">
                {{ formatPrice(order.total) }}
              </td>
              <td class="py-3 px-4">
                <UIcon name="i-heroicons-chevron-right" class="w-4 h-4 text-gray-400" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Empty -->
    <div v-else class="text-center py-20">
      <UIcon name="i-heroicons-clipboard-document-list" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {{ t('orders.noOrders', 'No orders yet') }}
      </h2>
      <p class="text-gray-500 mb-6">
        {{ t('orders.noOrdersDesc', 'Start shopping to see your order history here.') }}
      </p>
      <UButton :to="localePath('/')" variant="outline">
        {{ t('orders.startShopping', 'Start Shopping') }}
      </UButton>
    </div>

    <!-- Pagination -->
    <div v-if="meta && meta.totalPages > 1" class="flex justify-center mt-8">
      <UPagination
        v-model="currentPage"
        :total="meta.total"
        :items-per-page="meta.limit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront', middleware: ['auth'] })

const { t, localePath } = useI18n()

useSeoMeta({
  title: () => t('orders.title', 'Order History'),
})

interface OrderItem {
  id: number
  status: string
  total: number
  itemCount: number
  createdAt: string
}

const currentPage = ref(1)

const queryParams = computed(() => ({
  page: currentPage.value,
  limit: 10,
}))

const { data: ordersData, pending } = await useApi<OrderItem[]>('/api/account/orders', {
  query: queryParams,
  watch: [queryParams],
})

const orders = computed(() => ordersData.value?.data || [])
const meta = computed(() => (ordersData.value as any)?.meta || null)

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
</script>
