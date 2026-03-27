<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold">{{ t('panel.reports.customers', 'Customers Report') }}</h2>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="dateFrom" type="date" class="w-40" />
        <UInput v-model="dateTo" type="date" class="w-40" />
        <USelect v-model="sortBy" :items="sortByOptions" class="w-48" />
        <UButton :label="t('panel.reports.filter', 'Filter')" @click="refresh()" />
      </div>
    </UCard>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.totalCustomers', 'Total Customers') }}</p>
        <p class="text-2xl font-bold mt-1">{{ summary.totalCustomers }}</p>
      </UCard>
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.newCustomers', 'New Customers') }}</p>
        <p class="text-2xl font-bold mt-1">{{ summary.newCustomers }}</p>
      </UCard>
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.returningCustomers', 'Returning') }}</p>
        <p class="text-2xl font-bold mt-1">{{ summary.returningCustomers }}</p>
      </UCard>
      <UCard>
        <p class="text-sm text-gray-500">{{ t('panel.reports.newsletterSubscribers', 'Newsletter') }}</p>
        <p class="text-2xl font-bold mt-1">{{ summary.newsletterSubscribers }}</p>
      </UCard>
    </div>

    <!-- Data Table -->
    <UCard>
      <template #header><h3 class="font-semibold">{{ t('panel.reports.topCustomers', 'Top Customers') }}</h3></template>
      <UTable :data="reportData" :columns="columns" :loading="loading">
        <template #name-cell="{ row }">
          <NuxtLink :to="`/panel/customers/${row.original.id}`" class="text-primary hover:underline">
            {{ row.original.firstName }} {{ row.original.lastName }}
          </NuxtLink>
        </template>
        <template #totalSpent-cell="{ row }">{{ formatCurrency(row.original.totalSpent) }}</template>
        <template #lastOrder-cell="{ row }">{{ row.original.lastOrder ? formatDate(row.original.lastOrder) : '-' }}</template>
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
const sortBy = ref('totalSpent')
const page = ref(1)
const limit = 20

const sortByOptions = [
  { label: t('panel.reports.byTotalSpent', 'By Total Spent'), value: 'totalSpent' },
  { label: t('panel.reports.byOrderCount', 'By Order Count'), value: 'orderCount' },
  { label: t('panel.reports.byRecent', 'By Recent'), value: 'recent' },
]

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ sortBy: sortBy.value, page: String(page.value), limit: String(limit) })
    if (dateFrom.value) params.set('dateFrom', dateFrom.value)
    if (dateTo.value) params.set('dateTo', dateTo.value)
    return `/api/panel/reports/customers?${params.toString()}`
  }),
)

const summary = computed(() => data.value?.data?.summary || { totalCustomers: 0, newCustomers: 0, returningCustomers: 0, newsletterSubscribers: 0 })
const reportData = computed(() => data.value?.data?.rows || [])
const total = computed(() => data.value?.data?.total || 0)

const columns = [
  { accessorKey: 'name', header: t('panel.reports.customerName', 'Customer') },
  { accessorKey: 'email', header: t('panel.reports.email', 'Email') },
  { accessorKey: 'orderCount', header: t('panel.reports.orders', 'Orders') },
  { accessorKey: 'totalSpent', header: t('panel.reports.totalSpent', 'Total Spent') },
  { accessorKey: 'lastOrder', header: t('panel.reports.lastOrder', 'Last Order') },
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value || 0)
}

function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
</script>
