<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold">{{ t('panel.reports.products', 'Products Report') }}</h2>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="dateFrom" type="date" class="w-40" />
        <UInput v-model="dateTo" type="date" class="w-40" />
        <USelect v-model="sortBy" :items="sortByOptions" class="w-48" />
        <UButton :label="t('panel.reports.filter', 'Filter')" @click="refresh()" />
      </div>
    </UCard>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.totalProductsSold', 'Products Sold') }}</p>
        <p class="text-2xl font-bold mt-1">{{ summary.totalSold }}</p>
      </UCard>
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.totalRevenue', 'Total Revenue') }}</p>
        <p class="text-2xl font-bold mt-1">{{ formatCurrency(summary.totalRevenue) }}</p>
      </UCard>
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.uniqueProducts', 'Unique Products') }}</p>
        <p class="text-2xl font-bold mt-1">{{ summary.uniqueProducts }}</p>
      </UCard>
    </div>

    <!-- Data Table -->
    <UCard>
      <template #header><h3 class="font-semibold">{{ t('panel.reports.topProducts', 'Top Products') }}</h3></template>
      <UTable :data="reportData" :columns="columns" :loading="loading">
        <template #revenue-cell="{ row }">{{ formatCurrency(row.original.revenue) }}</template>
      </UTable>

      <div class="flex items-center justify-between mt-4 px-2">
        <span class="text-sm text-gray-500">{{ t('panel.total', 'Total: {count}', { count: total }) }}</span>
        <UPagination v-model="page" :total="total" :items-per-page="limit" />
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })
const { t } = useI18n()

const dateFrom = ref('')
const dateTo = ref('')
const sortBy = ref('quantity')
const page = ref(1)
const limit = 20

const sortByOptions = [
  { label: t('panel.reports.byQuantity', 'By Quantity'), value: 'quantity' },
  { label: t('panel.reports.byRevenue', 'By Revenue'), value: 'revenue' },
  { label: t('panel.reports.byViews', 'By Views'), value: 'views' },
]

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ sortBy: sortBy.value, page: String(page.value), limit: String(limit) })
    if (dateFrom.value) params.set('dateFrom', dateFrom.value)
    if (dateTo.value) params.set('dateTo', dateTo.value)
    return `/api/panel/reports/products?${params.toString()}`
  }),
)

const summary = computed(() => data.value?.data?.summary || { totalSold: 0, totalRevenue: 0, uniqueProducts: 0 })
const reportData = computed(() => data.value?.data?.rows || [])
const total = computed(() => data.value?.data?.total || 0)

const columns = [
  { accessorKey: 'name', header: t('panel.reports.productName', 'Product') },
  { accessorKey: 'model', header: t('panel.reports.model', 'Model') },
  { accessorKey: 'quantity', header: t('panel.reports.quantitySold', 'Qty Sold') },
  { accessorKey: 'revenue', header: t('panel.reports.revenue', 'Revenue') },
  { accessorKey: 'viewed', header: t('panel.reports.views', 'Views') },
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value || 0)
}
</script>
