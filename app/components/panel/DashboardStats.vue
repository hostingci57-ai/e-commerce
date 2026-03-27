<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <UCard v-for="stat in stats" :key="stat.label">
      <div class="flex items-center gap-4">
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          :class="stat.bgClass"
        >
          <UIcon :name="stat.icon" class="text-xl" :class="stat.iconClass" />
        </div>
        <div class="min-w-0">
          <p class="text-sm text-gray-500 dark:text-gray-400 truncate">{{ stat.label }}</p>
          <p class="text-2xl font-bold text-gray-900 dark:text-white">
            <template v-if="loading">
              <span class="inline-block w-16 h-7 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            </template>
            <template v-else>{{ stat.value }}</template>
          </p>
          <p v-if="stat.change !== undefined" class="text-xs mt-0.5" :class="stat.change >= 0 ? 'text-green-500' : 'text-red-500'">
            {{ stat.change >= 0 ? '+' : '' }}{{ stat.change }}%
            <span class="text-gray-400">{{ t('panel.dashboard.vs_last_month', 'vs last month') }}</span>
          </p>
        </div>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  totalOrders?: number
  totalRevenue?: number
  totalCustomers?: number
  totalProducts?: number
  orderChange?: number
  revenueChange?: number
  customerChange?: number
  productChange?: number
  currencySymbol?: string
  loading?: boolean
}>(), {
  totalOrders: 0,
  totalRevenue: 0,
  totalCustomers: 0,
  totalProducts: 0,
  currencySymbol: '',
  loading: false,
})

const { t } = useI18n()

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

function formatCurrency(n: number): string {
  const formatted = formatNumber(n)
  return props.currencySymbol ? `${props.currencySymbol}${formatted}` : formatted
}

const stats = computed(() => [
  {
    label: t('panel.dashboard.total_orders', 'Total Orders'),
    value: formatNumber(props.totalOrders),
    icon: 'i-heroicons-shopping-cart',
    bgClass: 'bg-blue-50 dark:bg-blue-900/20',
    iconClass: 'text-blue-500',
    change: props.orderChange,
  },
  {
    label: t('panel.dashboard.total_revenue', 'Revenue'),
    value: formatCurrency(props.totalRevenue),
    icon: 'i-heroicons-banknotes',
    bgClass: 'bg-green-50 dark:bg-green-900/20',
    iconClass: 'text-green-500',
    change: props.revenueChange,
  },
  {
    label: t('panel.dashboard.total_customers', 'Customers'),
    value: formatNumber(props.totalCustomers),
    icon: 'i-heroicons-users',
    bgClass: 'bg-purple-50 dark:bg-purple-900/20',
    iconClass: 'text-purple-500',
    change: props.customerChange,
  },
  {
    label: t('panel.dashboard.total_products', 'Products'),
    value: formatNumber(props.totalProducts),
    icon: 'i-heroicons-cube',
    bgClass: 'bg-orange-50 dark:bg-orange-900/20',
    iconClass: 'text-orange-500',
    change: props.productChange,
  },
])
</script>
