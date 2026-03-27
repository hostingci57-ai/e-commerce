<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.cmsPages.title', 'Pages') }}</h2>
      <UButton :label="t('panel.cmsPages.add', 'Add Page')" icon="i-heroicons-plus" to="/panel/cms/pages/create" />
    </div>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.cmsPages.search', 'Search pages...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
      </div>

      <UTable :data="items" :columns="columns" :loading="loading">
        <template #status-cell="{ row }">
          <UBadge :color="row.original.status ? 'success' : 'error'" variant="subtle" :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')" />
        </template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" :to="`/panel/cms/pages/${row.original.id}`" />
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
const page = ref(1)
const limit = 20

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    return `/api/panel/cms/pages?${params.toString()}`
  }),
)

const items = computed(() => data.value?.data || [])
const total = computed(() => data.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'title', header: t('panel.cmsPages.title', 'Title') },
  { accessorKey: 'sortOrder', header: t('panel.sortOrder', 'Sort Order') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

watch(search, () => { page.value = 1 })

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/cms/pages/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
