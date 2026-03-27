<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.reports.platformTitle', 'Platform Reports') }}</h2>
    </div>

    <!-- Platform Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <UCard v-for="stat in platformStats" :key="stat.key">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500 dark:text-gray-400">{{ stat.label }}</p>
            <p class="text-2xl font-bold mt-1">{{ stat.value }}</p>
          </div>
          <div class="p-3 rounded-lg" :class="stat.bgClass">
            <UIcon :name="stat.icon" class="w-6 h-6" :class="stat.iconClass" />
          </div>
        </div>
      </UCard>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Plan Distribution -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">{{ t('panel.reports.planDistribution', 'Plan Distribution') }}</h3>
        </template>
        <div class="space-y-4">
          <div
            v-for="plan in reportData?.planDistribution || []"
            :key="plan.plan"
            class="space-y-1"
          >
            <div class="flex items-center justify-between text-sm">
              <span class="font-medium">{{ plan.plan.charAt(0).toUpperCase() + plan.plan.slice(1) }}</span>
              <span class="text-gray-500">{{ plan.count }} {{ t('panel.reports.tenants', 'tenants') }}</span>
            </div>
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                class="h-2 rounded-full"
                :class="getPlanBarColor(plan.plan)"
                :style="{ width: `${totalTenants ? (plan.count / totalTenants * 100) : 0}%` }"
              />
            </div>
          </div>
          <div v-if="!reportData?.planDistribution?.length" class="text-center py-4 text-gray-400 text-sm">
            {{ t('panel.reports.noData', 'No data available') }}
          </div>
        </div>
      </UCard>

      <!-- Top Tenants by Revenue -->
      <UCard class="lg:col-span-2">
        <template #header>
          <h3 class="font-semibold">{{ t('panel.reports.topTenantsByRevenue', 'Top Tenants by Revenue') }}</h3>
        </template>
        <UTable
          :data="reportData?.tenantSalesSummary || []"
          :columns="tenantSalesColumns"
          :loading="loading"
        >
          <template #totalRevenue-cell="{ row }">
            {{ formatCurrency(row.original.totalRevenue) }}
          </template>
        </UTable>
        <div v-if="!reportData?.tenantSalesSummary?.length" class="text-center py-4 text-gray-400 text-sm">
          {{ t('panel.reports.noData', 'No data available') }}
        </div>
      </UCard>
    </div>

    <!-- Recent Tenants -->
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="font-semibold">{{ t('panel.reports.recentTenants', 'Recent Tenants') }}</h3>
          <UButton
            :label="t('panel.reports.manageAll', 'Manage All')"
            variant="link"
            to="/panel/tenants"
            trailing-icon="i-heroicons-arrow-right"
            size="sm"
          />
        </div>
      </template>
      <UTable
        :data="reportData?.recentTenants || []"
        :columns="recentTenantColumns"
        :loading="loading"
      >
        <template #status-cell="{ row }">
          <UBadge
            :color="row.original.status ? 'success' : 'error'"
            variant="subtle"
            :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')"
          />
        </template>
        <template #plan-cell="{ row }">
          <UBadge
            :color="getPlanColor(row.original.plan)"
            variant="subtle"
            :label="(row.original.plan || 'basic').charAt(0).toUpperCase() + (row.original.plan || 'basic').slice(1)"
          />
        </template>
        <template #createdAt-cell="{ row }">
          {{ formatDate(row.original.createdAt) }}
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['super-admin'] })

const { t } = useI18n()

const { data: platformResponse, pending: loading } = await useApi<{
  totalTenants: number
  totalOrders: number
  totalRevenue: string
  totalCustomers: number
  recentTenants: any[]
  planDistribution: { plan: string; count: number }[]
  tenantSalesSummary: { tenantName: string; totalOrders: number; totalRevenue: string; totalCustomers: number }[]
}>('/api/reports/platform')

const reportData = computed(() => platformResponse.value?.data)
const totalTenants = computed(() => reportData.value?.totalTenants ?? 0)

const platformStats = computed(() => [
  {
    key: 'tenants',
    label: t('panel.reports.totalTenants', 'Total Tenants'),
    value: reportData.value?.totalTenants ?? 0,
    icon: 'i-heroicons-building-office-2',
    bgClass: 'bg-indigo-50 dark:bg-indigo-950',
    iconClass: 'text-indigo-500',
  },
  {
    key: 'orders',
    label: t('panel.reports.totalOrders', 'Total Orders'),
    value: reportData.value?.totalOrders ?? 0,
    icon: 'i-heroicons-shopping-bag',
    bgClass: 'bg-blue-50 dark:bg-blue-950',
    iconClass: 'text-blue-500',
  },
  {
    key: 'revenue',
    label: t('panel.reports.totalRevenue', 'Total Revenue'),
    value: formatCurrency(reportData.value?.totalRevenue ?? 0),
    icon: 'i-heroicons-banknotes',
    bgClass: 'bg-green-50 dark:bg-green-950',
    iconClass: 'text-green-500',
  },
  {
    key: 'customers',
    label: t('panel.reports.totalCustomers', 'Total Customers'),
    value: reportData.value?.totalCustomers ?? 0,
    icon: 'i-heroicons-users',
    bgClass: 'bg-purple-50 dark:bg-purple-950',
    iconClass: 'text-purple-500',
  },
])

const tenantSalesColumns = [
  { accessorKey: 'tenantName', header: t('panel.reports.tenantName', 'Tenant') },
  { accessorKey: 'totalOrders', header: t('panel.reports.orders', 'Orders') },
  { accessorKey: 'totalRevenue', header: t('panel.reports.revenue', 'Revenue') },
  { accessorKey: 'totalCustomers', header: t('panel.reports.customers', 'Customers') },
]

const recentTenantColumns = [
  { accessorKey: 'id', header: '#' },
  { accessorKey: 'name', header: t('panel.tenants.name', 'Name') },
  { accessorKey: 'slug', header: t('panel.tenants.slug', 'Slug') },
  { accessorKey: 'plan', header: t('panel.tenants.plan', 'Plan') },
  { accessorKey: 'status', header: t('panel.tenants.status', 'Status') },
  { accessorKey: 'createdAt', header: t('panel.tenants.createdAt', 'Created') },
]

function getPlanColor(plan: string | null): 'success' | 'warning' | 'info' | 'neutral' {
  const colors: Record<string, 'success' | 'warning' | 'info' | 'neutral'> = {
    premium: 'success',
    standard: 'info',
    basic: 'warning',
  }
  return colors[plan || 'basic'] || 'neutral'
}

function getPlanBarColor(plan: string): string {
  const colors: Record<string, string> = {
    premium: 'bg-green-500',
    standard: 'bg-blue-500',
    basic: 'bg-yellow-500',
  }
  return colors[plan] || 'bg-gray-500'
}

function formatCurrency(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(num || 0)
}

function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
</script>
