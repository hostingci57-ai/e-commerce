<template>
  <div class="space-y-6">
    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <UCard v-for="stat in stats" :key="stat.key">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 dark:text-gray-400">{{ stat.label }}</p>
            <p class="text-2xl font-bold mt-1">{{ stat.value }}</p>
            <p v-if="stat.change" class="text-xs mt-1" :class="stat.change > 0 ? 'text-green-500' : 'text-red-500'">
              {{ stat.change > 0 ? '+' : '' }}{{ stat.change }}%
              <span class="text-gray-400">{{ t('panel.dashboard.vsLastMonth', 'vs last month') }}</span>
            </p>
          </div>
          <div class="p-3 rounded-lg" :class="stat.bgClass">
            <UIcon :name="stat.icon" class="w-6 h-6" :class="stat.iconClass" />
          </div>
        </div>
      </UCard>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Chart Placeholder -->
      <UCard class="lg:col-span-2">
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="font-semibold">{{ t('panel.dashboard.salesOverview', 'Sales Overview') }}</h3>
            <USelect
              v-model="chartPeriod"
              :items="chartPeriodOptions"
              size="sm"
              class="w-32"
            />
          </div>
        </template>
        <div class="h-64 flex items-center justify-center text-gray-400">
          <div class="text-center">
            <UIcon name="i-heroicons-chart-bar" class="w-12 h-12 mx-auto mb-2" />
            <p class="text-sm">{{ t('panel.dashboard.chartPlaceholder', 'Sales chart will be displayed here') }}</p>
          </div>
        </div>
      </UCard>

      <!-- Top Products -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">{{ t('panel.dashboard.topProducts', 'Top Products') }}</h3>
        </template>
        <div class="space-y-3">
          <div
            v-for="product in topProducts"
            :key="product.id"
            class="flex items-center gap-3"
          >
            <div class="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center shrink-0">
              <img
                v-if="product.image"
                :src="product.image"
                :alt="product.name"
                class="w-full h-full object-cover rounded-lg"
              >
              <UIcon v-else name="i-heroicons-photo" class="text-gray-400" />
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium truncate">{{ product.name }}</p>
              <p class="text-xs text-gray-500">{{ product.sold }} {{ t('panel.dashboard.sold', 'sold') }}</p>
            </div>
            <span class="text-sm font-medium">{{ formatCurrency(product.revenue) }}</span>
          </div>
          <div v-if="!topProducts.length" class="text-center py-4 text-gray-400 text-sm">
            {{ t('panel.dashboard.noData', 'No data available') }}
          </div>
        </div>
      </UCard>
    </div>

    <!-- Recent Orders -->
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="font-semibold">{{ t('panel.dashboard.recentOrders', 'Recent Orders') }}</h3>
          <UButton
            :label="t('panel.dashboard.viewAll', 'View All')"
            variant="link"
            to="/panel/sales/orders"
            trailing-icon="i-heroicons-arrow-right"
            size="sm"
          />
        </div>
      </template>
      <UTable
        :data="recentOrders"
        :columns="orderColumns"
        :loading="loading"
      >
        <template #status-cell="{ row }">
          <UBadge
            :color="getStatusColor(row.original.status)"
            variant="subtle"
            :label="row.original.status"
          />
        </template>
        <template #total-cell="{ row }">
          {{ formatCurrency(row.original.total) }}
        </template>
        <template #createdAt-cell="{ row }">
          {{ formatDate(row.original.createdAt) }}
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()

const chartPeriod = ref('month')
const chartPeriodOptions = [
  { label: t('panel.dashboard.week', 'Week'), value: 'week' },
  { label: t('panel.dashboard.month', 'Month'), value: 'month' },
  { label: t('panel.dashboard.year', 'Year'), value: 'year' },
]

// Fetch dashboard data
const { data: dashboardData, pending: loading } = await useApi<{
  stats: { orders: number; revenue: number; customers: number; products: number; ordersChange: number; revenueChange: number; customersChange: number; productsChange: number }
  recentOrders: any[]
  topProducts: any[]
}>('/api/reports/dashboard')

const statsData = computed(() => dashboardData.value?.data?.stats || { orders: 0, revenue: 0, customers: 0, products: 0, ordersChange: 0, revenueChange: 0, customersChange: 0, productsChange: 0 })
const recentOrders = computed(() => dashboardData.value?.data?.recentOrders || [])
const topProducts = computed(() => dashboardData.value?.data?.topProducts || [])

const stats = computed(() => [
  {
    key: 'orders',
    label: t('panel.dashboard.totalOrders', 'Total Orders'),
    value: statsData.value.orders,
    change: statsData.value.ordersChange,
    icon: 'i-heroicons-shopping-bag',
    bgClass: 'bg-blue-50 dark:bg-blue-950',
    iconClass: 'text-blue-500',
  },
  {
    key: 'revenue',
    label: t('panel.dashboard.totalRevenue', 'Total Revenue'),
    value: formatCurrency(statsData.value.revenue),
    change: statsData.value.revenueChange,
    icon: 'i-heroicons-banknotes',
    bgClass: 'bg-green-50 dark:bg-green-950',
    iconClass: 'text-green-500',
  },
  {
    key: 'customers',
    label: t('panel.dashboard.totalCustomers', 'Total Customers'),
    value: statsData.value.customers,
    change: statsData.value.customersChange,
    icon: 'i-heroicons-users',
    bgClass: 'bg-purple-50 dark:bg-purple-950',
    iconClass: 'text-purple-500',
  },
  {
    key: 'products',
    label: t('panel.dashboard.totalProducts', 'Total Products'),
    value: statsData.value.products,
    change: statsData.value.productsChange,
    icon: 'i-heroicons-cube',
    bgClass: 'bg-orange-50 dark:bg-orange-950',
    iconClass: 'text-orange-500',
  },
])

const orderColumns = [
  { accessorKey: 'id', header: '#' },
  { accessorKey: 'customerName', header: t('panel.orders.customer', 'Customer') },
  { accessorKey: 'total', header: t('panel.orders.total', 'Total') },
  { accessorKey: 'status', header: t('panel.orders.status', 'Status') },
  { accessorKey: 'createdAt', header: t('panel.orders.date', 'Date') },
]

function getStatusColor(status: string): 'success' | 'warning' | 'error' | 'info' | 'neutral' {
  const colors: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
    completed: 'success',
    processing: 'info',
    pending: 'warning',
    cancelled: 'error',
    shipped: 'info',
  }
  return colors[status?.toLowerCase()] || 'neutral'
}

function formatCurrency(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(num || 0)
}

function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
</script>
