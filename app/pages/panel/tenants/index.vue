<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.tenants.title', 'Tenants') }}</h2>
      <UButton :label="t('panel.tenants.add', 'Add Tenant')" icon="i-heroicons-plus" to="/panel/tenants/create" />
    </div>

    <UCard>
      <div class="flex gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.tenants.search', 'Search tenants...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
        <USelect v-model="statusFilter" :items="statusOptions" class="w-40" />
      </div>

      <UTable :data="items" :columns="columns" :loading="loading">
        <template #logo-cell="{ row }">
          <div class="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded overflow-hidden">
            <img v-if="row.original.logo" :src="row.original.logo" class="w-full h-full object-cover">
            <UIcon v-else name="i-heroicons-building-office" class="w-full h-full p-1.5 text-gray-400" />
          </div>
        </template>
        <template #status-cell="{ row }">
          <UBadge :color="row.original.status ? 'success' : 'error'" variant="subtle" :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')" />
        </template>
        <template #plan-cell="{ row }">
          <UBadge variant="subtle" :label="row.original.plan || 'free'" />
        </template>
        <template #createdAt-cell="{ row }">{{ formatDate(row.original.createdAt) }}</template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" :to="`/panel/tenants/${row.original.id}`" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteItem(row.original.id)" />
          </div>
        </template>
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
const search = ref('')
const statusFilter = ref('')
const page = ref(1)
const limit = 20

const statusOptions = [
  { label: t('panel.allStatuses', 'All'), value: '' },
  { label: t('panel.active', 'Active'), value: '1' },
  { label: t('panel.inactive', 'Inactive'), value: '0' },
]

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    if (statusFilter.value) params.set('status', statusFilter.value)
    return `/api/panel/tenants?${params.toString()}`
  }),
)
const items = computed(() => data.value?.data || [])
const total = computed(() => data.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'logo', header: '' },
  { accessorKey: 'name', header: t('panel.tenants.name', 'Name') },
  { accessorKey: 'slug', header: t('panel.tenants.slug', 'Slug') },
  { accessorKey: 'email', header: t('panel.tenants.email', 'Email') },
  { accessorKey: 'plan', header: t('panel.tenants.plan', 'Plan') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'createdAt', header: t('panel.tenants.created', 'Created') },
  { accessorKey: 'actions', header: '' },
]

watch([search, statusFilter], () => { page.value = 1 })

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/tenants/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}

function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
</script>
