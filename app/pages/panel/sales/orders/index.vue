<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.orders.title', 'Orders') }}</h2>
    </div>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.orders.search', 'Search by order #, customer...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
        <USelect v-model="statusFilter" :items="statusOptions" class="w-48" />
        <UInput v-model="dateFrom" type="date" :placeholder="t('panel.orders.dateFrom', 'From')" class="w-40" />
        <UInput v-model="dateTo" type="date" :placeholder="t('panel.orders.dateTo', 'To')" class="w-40" />
      </div>

      <UTable :data="orders" :columns="columns" :loading="loading">
        <template #id-cell="{ row }">
          <NuxtLink :to="`/panel/sales/orders/${row.original.id}`" class="text-primary font-medium hover:underline">
            #{{ row.original.id }}
          </NuxtLink>
        </template>
        <template #customerName-cell="{ row }">
          {{ row.original.firstName }} {{ row.original.lastName }}
        </template>
        <template #total-cell="{ row }">
          {{ formatCurrency(row.original.total) }}
        </template>
        <template #status-cell="{ row }">
          <UBadge :color="getStatusColor(row.original.statusName)" variant="subtle" :label="row.original.statusName || '-'" />
        </template>
        <template #createdAt-cell="{ row }">
          {{ formatDate(row.original.createdAt) }}
        </template>
        <template #actions-cell="{ row }">
          <UButton icon="i-heroicons-eye" variant="ghost" size="sm" :to="`/panel/sales/orders/${row.original.id}`" />
        </template>
      </UTable>

      <div class="flex items-center justify-between mt-4 px-2">
        <span class="text-sm text-gray-500">
          {{ t('panel.showing', 'Showing {from}-{to} of {total}', { from: (page - 1) * limit + 1, to: Math.min(page * limit, total), total }) }}
        </span>
        <UPagination v-model="page" :total="total" :items-per-page="limit" />
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const search = ref('')
const statusFilter = ref('')
const dateFrom = ref('')
const dateTo = ref('')
const page = ref(1)
const limit = 20

const statusOptions = [
  { label: t('panel.allStatuses', 'All Statuses'), value: '' },
  { label: t('panel.orders.pending', 'Pending'), value: 'pending' },
  { label: t('panel.orders.processing', 'Processing'), value: 'processing' },
  { label: t('panel.orders.shipped', 'Shipped'), value: 'shipped' },
  { label: t('panel.orders.completed', 'Completed'), value: 'completed' },
  { label: t('panel.orders.cancelled', 'Cancelled'), value: 'cancelled' },
]

const { data, pending: loading } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    if (statusFilter.value) params.set('status', statusFilter.value)
    if (dateFrom.value) params.set('dateFrom', dateFrom.value)
    if (dateTo.value) params.set('dateTo', dateTo.value)
    return `/api/panel/sales/orders?${params.toString()}`
  }),
)

const orders = computed(() => data.value?.data || [])
const total = computed(() => data.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'id', header: '#' },
  { accessorKey: 'customerName', header: t('panel.orders.customer', 'Customer') },
  { accessorKey: 'email', header: t('panel.orders.email', 'Email') },
  { accessorKey: 'total', header: t('panel.orders.total', 'Total') },
  { accessorKey: 'status', header: t('panel.orders.status', 'Status') },
  { accessorKey: 'createdAt', header: t('panel.orders.date', 'Date') },
  { accessorKey: 'actions', header: '' },
]

watch([search, statusFilter, dateFrom, dateTo], () => { page.value = 1 })

function getStatusColor(status: string): 'success' | 'warning' | 'error' | 'info' | 'neutral' {
  const colors: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
    completed: 'success', processing: 'info', pending: 'warning', cancelled: 'error', shipped: 'info',
  }
  return colors[status?.toLowerCase()] || 'neutral'
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value || 0)
}

function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date))
}
</script>
