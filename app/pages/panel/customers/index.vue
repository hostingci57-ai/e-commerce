<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.customers.title', 'Customers') }}</h2>
    </div>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.customers.search', 'Search by name, email...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
        <USelect v-model="statusFilter" :items="statusOptions" class="w-40" />
        <USelect v-model="groupFilter" :items="groupOptions" class="w-48" />
      </div>

      <UTable :data="customers" :columns="columns" :loading="loading">
        <template #name-cell="{ row }">
          <NuxtLink :to="`/panel/customers/${row.original.id}`" class="text-primary hover:underline font-medium">
            {{ row.original.firstName }} {{ row.original.lastName }}
          </NuxtLink>
        </template>
        <template #status-cell="{ row }">
          <UBadge :color="row.original.status ? 'success' : 'error'" variant="subtle" :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')" />
        </template>
        <template #newsletter-cell="{ row }">
          <UIcon :name="row.original.newsletter ? 'i-heroicons-check-circle-solid' : 'i-heroicons-x-circle'" :class="row.original.newsletter ? 'text-green-500' : 'text-gray-400'" class="w-5 h-5" />
        </template>
        <template #createdAt-cell="{ row }">
          {{ formatDate(row.original.createdAt) }}
        </template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-eye" variant="ghost" size="sm" :to="`/panel/customers/${row.original.id}`" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="confirmDelete(row.original)" />
          </div>
        </template>
      </UTable>

      <div class="flex items-center justify-between mt-4 px-2">
        <span class="text-sm text-gray-500">{{ t('panel.showing', 'Showing {from}-{to} of {total}', { from: (page - 1) * limit + 1, to: Math.min(page * limit, total), total }) }}</span>
        <UPagination v-model="page" :total="total" :items-per-page="limit" />
      </div>
    </UCard>

    <UModal v-model:open="deleteModalOpen">
      <template #header><h3 class="font-semibold">{{ t('panel.customers.deleteTitle', 'Delete Customer') }}</h3></template>
      <template #body><p>{{ t('panel.customers.deleteConfirm', 'Are you sure?') }}</p></template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" @click="deleteModalOpen = false" />
          <UButton :label="t('panel.delete', 'Delete')" color="error" :loading="deleting" @click="deleteItem" />
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const search = ref('')
const statusFilter = ref('')
const groupFilter = ref('')
const page = ref(1)
const limit = 20

const statusOptions = [
  { label: t('panel.allStatuses', 'All'), value: '' },
  { label: t('panel.active', 'Active'), value: '1' },
  { label: t('panel.inactive', 'Inactive'), value: '0' },
]

const { data: groupData } = await useApi<any>('/api/panel/customers/groups/list')
const groupOptions = computed(() => {
  const items = groupData.value?.data || []
  return [{ label: t('panel.customers.allGroups', 'All Groups'), value: '' }, ...items.map((g: any) => ({ label: g.name, value: String(g.id) }))]
})

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    if (statusFilter.value) params.set('status', statusFilter.value)
    if (groupFilter.value) params.set('customerGroupId', groupFilter.value)
    return `/api/panel/customers?${params.toString()}`
  }),
)

const customers = computed(() => data.value?.data || [])
const total = computed(() => data.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'name', header: t('panel.customers.name', 'Name') },
  { accessorKey: 'email', header: t('panel.customers.email', 'Email') },
  { accessorKey: 'phone', header: t('panel.customers.phone', 'Phone') },
  { accessorKey: 'newsletter', header: t('panel.customers.newsletter', 'Newsletter') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'createdAt', header: t('panel.customers.joined', 'Joined') },
  { accessorKey: 'actions', header: '' },
]

watch([search, statusFilter, groupFilter], () => { page.value = 1 })

const deleteModalOpen = ref(false)
const deleteTarget = ref<any>(null)
const deleting = ref(false)

function confirmDelete(item: any) { deleteTarget.value = item; deleteModalOpen.value = true }

async function deleteItem() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/panel/customers/${deleteTarget.value.id}`, { method: 'DELETE' })
    deleteModalOpen.value = false
    refresh()
  } catch (err) { console.error(err) } finally { deleting.value = false }
}

function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
</script>
