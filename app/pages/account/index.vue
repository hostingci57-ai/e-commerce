<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Welcome -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        {{ t('account.welcome', 'Welcome, {name}', { name: authStore.fullName }) }}
      </h1>
      <p class="text-gray-500">
        {{ t('account.welcomeDesc', 'Manage your account, orders, and preferences.') }}
      </p>
    </div>

    <!-- Quick links grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
      <NuxtLink
        v-for="link in quickLinks"
        :key="link.to"
        :to="link.to"
        class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 hover:border-primary-500 hover:shadow-md transition-all group"
      >
        <UIcon :name="link.icon" class="w-8 h-8 text-primary-500 mb-3" />
        <h3 class="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600">{{ link.label }}</h3>
        <p class="text-sm text-gray-500 mt-1">{{ link.description }}</p>
      </NuxtLink>
    </div>

    <!-- Recent orders -->
    <div class="mb-12">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
          {{ t('account.recentOrders', 'Recent Orders') }}
        </h2>
        <NuxtLink
          :to="localePath('/account/orders')"
          class="text-sm text-primary-600 hover:text-primary-700"
        >
          {{ t('account.viewAll', 'View All') }}
        </NuxtLink>
      </div>

      <div v-if="ordersPending" class="animate-pulse space-y-3">
        <div v-for="i in 3" :key="i" class="bg-gray-100 dark:bg-gray-900 rounded-lg h-16" />
      </div>

      <div v-else-if="recentOrders.length > 0" class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-800">
              <th class="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">{{ t('orders.orderNo', 'Order #') }}</th>
              <th class="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">{{ t('orders.date', 'Date') }}</th>
              <th class="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase">{{ t('orders.status', 'Status') }}</th>
              <th class="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase">{{ t('orders.total', 'Total') }}</th>
              <th class="w-10" />
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="order in recentOrders"
              :key="order.id"
              class="border-b border-gray-100 dark:border-gray-800/50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50"
            >
              <td class="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">
                #{{ order.id }}
              </td>
              <td class="py-3 px-4 text-sm text-gray-500 hidden sm:table-cell">
                {{ formatDate(order.createdAt) }}
              </td>
              <td class="py-3 px-4">
                <UBadge :color="getOrderStatusColor(order.status)" variant="subtle" size="xs">
                  {{ order.status }}
                </UBadge>
              </td>
              <td class="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white text-right">
                {{ formatPrice(order.total) }}
              </td>
              <td class="py-3 px-4">
                <NuxtLink :to="localePath(`/account/orders/${order.id}`)">
                  <UIcon name="i-heroicons-chevron-right" class="w-4 h-4 text-gray-400" />
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="text-center py-8 bg-gray-50 dark:bg-gray-900 rounded-xl">
        <p class="text-gray-500 text-sm">{{ t('account.noRecentOrders', 'No orders yet.') }}</p>
        <UButton :to="localePath('/')" variant="ghost" size="sm" class="mt-2">
          {{ t('account.startShopping', 'Start Shopping') }}
        </UButton>
      </div>
    </div>

    <!-- Saved addresses -->
    <div>
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
          {{ t('account.savedAddresses', 'Saved Addresses') }}
        </h2>
        <NuxtLink
          :to="localePath('/account/addresses')"
          class="text-sm text-primary-600 hover:text-primary-700"
        >
          {{ t('account.manage', 'Manage') }}
        </NuxtLink>
      </div>

      <div v-if="addresses.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="addr in addresses.slice(0, 3)"
          :key="addr.id"
          class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4"
        >
          <div class="flex items-start justify-between">
            <div>
              <p class="font-medium text-gray-900 dark:text-white text-sm">
                {{ addr.firstName }} {{ addr.lastName }}
              </p>
              <p class="text-sm text-gray-500 mt-1">{{ addr.address1 }}</p>
              <p class="text-sm text-gray-500">{{ addr.city }}, {{ addr.postcode }}</p>
            </div>
            <UBadge v-if="addr.isDefault" color="primary" variant="subtle" size="xs">
              {{ t('account.default', 'Default') }}
            </UBadge>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-8 bg-gray-50 dark:bg-gray-900 rounded-xl">
        <p class="text-gray-500 text-sm">{{ t('account.noAddresses', 'No saved addresses.') }}</p>
        <UButton :to="localePath('/account/addresses')" variant="ghost" size="sm" class="mt-2">
          {{ t('account.addAddress', 'Add Address') }}
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront', middleware: ['auth'] })

const { t, localePath } = useI18n()
const authStore = useAuthStore()

useSeoMeta({
  title: () => t('account.title', 'My Account'),
})

const quickLinks = computed(() => [
  {
    to: localePath('/account/orders'),
    icon: 'i-heroicons-clipboard-document-list',
    label: t('account.orders', 'Orders'),
    description: t('account.ordersDesc', 'View order history'),
  },
  {
    to: localePath('/account/wishlist'),
    icon: 'i-heroicons-heart',
    label: t('account.wishlist', 'Wishlist'),
    description: t('account.wishlistDesc', 'Your saved products'),
  },
  {
    to: localePath('/account/addresses'),
    icon: 'i-heroicons-map-pin',
    label: t('account.addresses', 'Addresses'),
    description: t('account.addressesDesc', 'Manage addresses'),
  },
  {
    to: localePath('/account/settings'),
    icon: 'i-heroicons-cog-6-tooth',
    label: t('account.settings', 'Settings'),
    description: t('account.settingsDesc', 'Profile & password'),
  },
])

// Recent orders
interface OrderItem {
  id: number
  status: string
  total: number
  createdAt: string
}

const { data: ordersData, pending: ordersPending } = await useApi<OrderItem[]>('/api/account/orders', {
  query: { limit: 5 },
})
const recentOrders = computed(() => ordersData.value?.data || [])

// Addresses
interface AddressItem {
  id: number
  firstName: string
  lastName: string
  address1: string
  city: string
  postcode: string | null
  isDefault: boolean
}

const { data: addrData } = await useApi<AddressItem[]>('/api/account/addresses')
const addresses = computed(() => addrData.value?.data || [])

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
