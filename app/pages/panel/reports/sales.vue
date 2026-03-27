<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold">{{ t('panel.reports.sales', 'Sales Report') }}</h2>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="dateFrom" type="date" :placeholder="t('panel.reports.dateFrom', 'From')" class="w-40" />
        <UInput v-model="dateTo" type="date" :placeholder="t('panel.reports.dateTo', 'To')" class="w-40" />
        <USelect v-model="groupBy" :items="groupByOptions" class="w-40" />
        <UButton :label="t('panel.reports.filter', 'Filter')" @click="refresh()" />
      </div>
    </UCard>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.totalOrders', 'Total Orders') }}</p>
        <p class="text-2xl font-bold mt-1">{{ summary.totalOrders }}</p>
      </UCard>
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.totalSales', 'Total Sales') }}</p>
        <p class="text-2xl font-bold mt-1">{{ formatCurrency(summary.totalSales) }}</p>
      </UCard>
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.avgOrderValue', 'Avg Order Value') }}</p>
        <p class="text-2xl font-bold mt-1">{{ formatCurrency(summary.avgOrderValue) }}</p>
      </UCard>
    </div>

    <!-- Chart Placeholder -->
    <UCard>
      <template #header><h3 class="font-semibold">{{ t('panel.reports.salesChart', 'Sales Over Time') }}</h3></template>
      <div class="h-64 flex items-center justify-center text-gray-400">
        <div class="text-center">
          <UIcon name="i-heroicons-chart-bar" class="w-12 h-12 mx-auto mb-2" />
          <p class="text-sm">{{ t('panel.reports.chartPlaceholder', 'Chart will be displayed here') }}</p>
        </div>
      </div>
    </UCard>

    <!-- Data Table -->
    <UCard>
      <template #header><h3 class="font-semibold">{{ t('panel.reports.salesData', 'Sales Data') }}</h3></template>
      <UTable :data="reportData" :columns="columns" :loading="loading">
        <template #revenue-cell="{ row }">{{ formatCurrency(row.original.revenue) }}</template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })
const { t } = useI18n()

const dateFrom = ref('')
const dateTo = ref('')
const groupBy = ref('day')

const groupByOptions = [
  { label: t('panel.reports.daily', 'Daily'), value: 'day' },
  { label: t('panel.reports.weekly', 'Weekly'), value: 'week' },
  { label: t('panel.reports.monthly', 'Monthly'), value: 'month' },
  { label: t('panel.reports.yearly', 'Yearly'), value: 'year' },
]

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ groupBy: groupBy.value })
    if (dateFrom.value) params.set('dateFrom', dateFrom.value)
    if (dateTo.value) params.set('dateTo', dateTo.value)
    return `/api/panel/reports/sales?${params.toString()}`
  }),
)

const summary = computed(() => data.value?.data?.summary || { totalOrders: 0, totalSales: 0, avgOrderValue: 0 })
const reportData = computed(() => data.value?.data?.rows || [])

const columns = [
  { accessorKey: 'period', header: t('panel.reports.period', 'Period') },
  { accessorKey: 'orders', header: t('panel.reports.orders', 'Orders') },
  { accessorKey: 'revenue', header: t('panel.reports.revenue', 'Revenue') },
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value || 0)
}
</script>
