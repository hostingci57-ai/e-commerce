<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.products.title', 'Products') }}</h2>
      <UButton
        :label="t('panel.products.add', 'Add Product')"
        icon="i-heroicons-plus"
        to="/panel/catalog/products/create"
      />
    </div>

    <!-- Filters -->
    <UCard>
      <div class="flex flex-col sm:flex-row gap-3">
        <UInput
          v-model="search"
          :placeholder="t('panel.products.search', 'Search products...')"
          icon="i-heroicons-magnifying-glass"
          class="flex-1"
        />
        <USelect
          v-model="statusFilter"
          :items="statusOptions"
          :placeholder="t('panel.products.filterStatus', 'All Statuses')"
          class="w-40"
        />
        <USelect
          v-model="categoryFilter"
          :items="categoryOptions"
          :placeholder="t('panel.products.filterCategory', 'All Categories')"
          class="w-48"
        />
      </div>
    </UCard>

    <!-- Bulk Actions -->
    <div v-if="selectedRows.length > 0" class="flex items-center gap-3">
      <span class="text-sm text-gray-500">
        {{ t('panel.selected', '{count} selected', { count: selectedRows.length }) }}
      </span>
      <UButton
        :label="t('panel.actions.enable', 'Enable')"
        variant="outline"
        size="sm"
        @click="bulkAction('enable')"
      />
      <UButton
        :label="t('panel.actions.disable', 'Disable')"
        variant="outline"
        size="sm"
        @click="bulkAction('disable')"
      />
      <UButton
        :label="t('panel.actions.delete', 'Delete')"
        variant="outline"
        color="error"
        size="sm"
        @click="bulkAction('delete')"
      />
    </div>

    <!-- Table -->
    <UCard>
      <UTable
        v-model:row-selection="rowSelection"
        :data="products"
        :columns="columns"
        :loading="loading"
      >
        <template #image-cell="{ row }">
          <div class="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded overflow-hidden">
            <img
              v-if="row.original.image"
              :src="row.original.image"
              :alt="row.original.name"
              class="w-full h-full object-cover"
            >
            <UIcon v-else name="i-heroicons-photo" class="w-full h-full p-2 text-gray-400" />
          </div>
        </template>
        <template #price-cell="{ row }">
          {{ formatCurrency(row.original.price) }}
        </template>
        <template #status-cell="{ row }">
          <UBadge
            :color="row.original.status ? 'success' : 'error'"
            variant="subtle"
            :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')"
          />
        </template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton
              icon="i-heroicons-pencil-square"
              variant="ghost"
              size="sm"
              :to="`/panel/catalog/products/${row.original.id}`"
            />
            <UButton
              icon="i-heroicons-trash"
              variant="ghost"
              color="error"
              size="sm"
              @click="confirmDelete(row.original)"
            />
          </div>
        </template>
      </UTable>

      <div class="flex items-center justify-between mt-4 px-2">
        <span class="text-sm text-gray-500">
          {{ t('panel.showing', 'Showing {from}-{to} of {total}', { from: (page - 1) * limit + 1, to: Math.min(page * limit, total), total }) }}
        </span>
        <UPagination v-model="page" :total="total" :items-per-page="limit" />
      </div>
    </UCard>

    <!-- Delete Confirmation -->
    <UModal v-model:open="deleteModalOpen">
      <template #header>
        <h3 class="font-semibold">{{ t('panel.products.deleteTitle', 'Delete Product') }}</h3>
      </template>
      <template #body>
        <p>{{ t('panel.products.deleteConfirm', 'Are you sure you want to delete this product? This action cannot be undone.') }}</p>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton
            :label="t('panel.cancel', 'Cancel')"
            variant="outline"
            @click="deleteModalOpen = false"
          />
          <UButton
            :label="t('panel.delete', 'Delete')"
            color="error"
            :loading="deleting"
            @click="deleteProduct"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import type { PaginatedResponse } from '~~/shared/types/api'

definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()

const search = ref('')
const statusFilter = ref<string>('')
const categoryFilter = ref<string>('')
const page = ref(1)
const limit = 20
const rowSelection = ref<Record<string, boolean>>({})

const statusOptions = [
  { label: t('panel.allStatuses', 'All Statuses'), value: '' },
  { label: t('panel.active', 'Active'), value: '1' },
  { label: t('panel.inactive', 'Inactive'), value: '0' },
]

// Fetch categories for filter
const { data: categoriesData } = await useApi<Array<{ id: number; name: string }>>('/api/panel/catalog/categories/list')
const categoryOptions = computed(() => {
  const cats = categoriesData.value?.data || []
  return [
    { label: t('panel.products.filterCategory', 'All Categories'), value: '' },
    ...cats.map(c => ({ label: c.name, value: String(c.id) })),
  ]
})

// Fetch products
const queryParams = computed(() => ({
  page: page.value,
  limit,
  search: search.value || undefined,
  status: statusFilter.value || undefined,
  categoryId: categoryFilter.value || undefined,
}))

const { data: productsData, pending: loading, refresh } = await useApi<PaginatedResponse<any>>(
  computed(() => {
    const params = new URLSearchParams()
    params.set('page', String(queryParams.value.page))
    params.set('limit', String(queryParams.value.limit))
    if (queryParams.value.search) params.set('search', queryParams.value.search)
    if (queryParams.value.status) params.set('status', queryParams.value.status)
    if (queryParams.value.categoryId) params.set('categoryId', queryParams.value.categoryId)
    return `/api/panel/catalog/products?${params.toString()}`
  }),
)

const products = computed(() => (productsData.value as any)?.data || [])
const total = computed(() => (productsData.value as any)?.meta?.total || 0)

const selectedRows = computed(() => {
  return Object.keys(rowSelection.value).filter(k => rowSelection.value[k])
})

const columns = [
  { accessorKey: 'image', header: t('panel.products.image', 'Image') },
  { accessorKey: 'name', header: t('panel.products.name', 'Name') },
  { accessorKey: 'model', header: t('panel.products.model', 'Model') },
  { accessorKey: 'price', header: t('panel.products.price', 'Price') },
  { accessorKey: 'quantity', header: t('panel.products.stock', 'Stock') },
  { accessorKey: 'status', header: t('panel.products.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

// Watch search/filters to reset page
watch([search, statusFilter, categoryFilter], () => {
  page.value = 1
})

// Delete
const deleteModalOpen = ref(false)
const deleteTarget = ref<any>(null)
const deleting = ref(false)

function confirmDelete(product: any) {
  deleteTarget.value = product
  deleteModalOpen.value = true
}

async function deleteProduct() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/panel/catalog/products/${deleteTarget.value.id}`, { method: 'DELETE' })
    deleteModalOpen.value = false
    refresh()
  } catch (err) {
    console.error('Delete failed:', err)
  } finally {
    deleting.value = false
  }
}

async function bulkAction(action: string) {
  const ids = selectedRows.value
  if (!ids.length) return
  try {
    await $fetch('/api/panel/catalog/products/bulk', {
      method: 'POST',
      body: { action, ids: ids.map(Number) },
    })
    rowSelection.value = {}
    refresh()
  } catch (err) {
    console.error('Bulk action failed:', err)
  }
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value || 0)
}
</script>
