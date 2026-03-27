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
        <USelect v-model="planFilter" :items="planFilterOptions" class="w-40" />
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
          <UBadge variant="subtle" :label="row.original.plan || 'basic'" />
        </template>
        <template #createdAt-cell="{ row }">{{ formatDate(row.original.createdAt) }}</template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" :to="`/panel/tenants/${row.original.id}`" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="confirmDelete(row.original)" />
          </div>
        </template>
      </UTable>

      <div class="flex items-center justify-between mt-4 px-2">
        <span class="text-sm text-gray-500">{{ t('panel.total', 'Total: {count}', { count: total }) }}</span>
        <UPagination v-model="page" :total="total" :items-per-page="limit" />
      </div>
    </UCard>

    <!-- Delete Confirmation Modal -->
    <UModal v-model:open="showDeleteModal">
      <template #content>
        <div class="p-6 space-y-4">
          <h3 class="text-lg font-semibold text-red-600">{{ t('panel.tenants.deleteTenant', 'Delete Tenant') }}</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            {{ t('panel.tenants.deleteWarning', 'Are you sure you want to delete tenant "{name}"? This will permanently remove ALL data including products, orders, customers, and settings. This action cannot be undone.', { name: deletingTenant?.name }) }}
          </p>
          <p v-if="deleteError" class="text-sm text-red-500">{{ deleteError }}</p>
          <div class="flex justify-end gap-3">
            <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" @click="showDeleteModal = false" />
            <UButton :label="t('panel.tenants.confirmDelete', 'Delete Permanently')" color="error" :loading="deleting" @click="executeDelete" />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['super-admin'] })
const { t } = useI18n()
const search = ref('')
const statusFilter = ref('')
const planFilter = ref('')
const page = ref(1)
const limit = 20

const statusOptions = [
  { label: t('panel.allStatuses', 'All Statuses'), value: '' },
  { label: t('panel.active', 'Active'), value: '1' },
  { label: t('panel.inactive', 'Inactive'), value: '0' },
]

const planFilterOptions = [
  { label: t('panel.allPlans', 'All Plans'), value: '' },
  { label: 'Basic', value: 'basic' },
  { label: 'Standard', value: 'standard' },
  { label: 'Premium', value: 'premium' },
]

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    if (statusFilter.value) params.set('status', statusFilter.value)
    if (planFilter.value) params.set('plan', planFilter.value)
    return `/api/tenant?${params.toString()}`
  }),
)
const items = computed(() => data.value?.data?.items || data.value?.data || [])
const total = computed(() => data.value?.data?.pagination?.total || data.value?.meta?.total || 0)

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

watch([search, statusFilter, planFilter], () => { page.value = 1 })

// Delete with confirmation modal
const showDeleteModal = ref(false)
const deletingTenant = ref<any>(null)
const deleting = ref(false)
const deleteError = ref('')

function confirmDelete(tenant: any) {
  deletingTenant.value = tenant
  deleteError.value = ''
  showDeleteModal.value = true
}

async function executeDelete() {
  if (!deletingTenant.value) return
  deleting.value = true
  deleteError.value = ''
  try {
    await $fetch(`/api/tenant/${deletingTenant.value.id}`, {
      method: 'DELETE',
      body: { confirm: true },
    })
    showDeleteModal.value = false
    deletingTenant.value = null
    refresh()
  } catch (err: any) {
    deleteError.value = err?.data?.message || err?.statusMessage || 'Failed to delete tenant'
    console.error(err)
  } finally {
    deleting.value = false
  }
}

function formatDate(date: string | Date) {
  if (!date) return '-'
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
</script>
