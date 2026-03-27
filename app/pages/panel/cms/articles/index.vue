<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.articles.title', 'Articles') }}</h2>
      <UButton :label="t('panel.articles.add', 'Add Article')" icon="i-heroicons-plus" to="/panel/cms/articles/create" />
    </div>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.articles.search', 'Search articles...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
        <USelect v-model="statusFilter" :items="statusOptions" class="w-40" />
      </div>

      <UTable :data="items" :columns="columns" :loading="loading">
        <template #status-cell="{ row }">
          <UBadge :color="row.original.status ? 'success' : 'error'" variant="subtle" :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')" />
        </template>
        <template #createdAt-cell="{ row }">{{ formatDate(row.original.createdAt) }}</template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" :to="`/panel/cms/articles/${row.original.id}`" />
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
    return `/api/panel/cms/articles?${params.toString()}`
  }),
)

const items = computed(() => data.value?.data || [])
const total = computed(() => data.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'title', header: t('panel.articles.articleTitle', 'Title') },
  { accessorKey: 'topicName', header: t('panel.articles.topic', 'Topic') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'createdAt', header: t('panel.articles.date', 'Date') },
  { accessorKey: 'actions', header: '' },
]

watch([search, statusFilter], () => { page.value = 1 })

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/cms/articles/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}

function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
</script>
