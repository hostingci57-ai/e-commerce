<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.reviews.title', 'Reviews') }}</h2>
    </div>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.reviews.search', 'Search reviews...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
        <USelect v-model="statusFilter" :items="statusOptions" class="w-40" />
      </div>

      <UTable :data="items" :columns="columns" :loading="loading">
        <template #rating-cell="{ row }">
          <div class="flex items-center gap-1">
            <UIcon
              v-for="star in 5"
              :key="star"
              :name="star <= row.original.rating ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
              class="w-4 h-4"
              :class="star <= row.original.rating ? 'text-yellow-400' : 'text-gray-300'"
            />
          </div>
        </template>
        <template #status-cell="{ row }">
          <UBadge
            :color="row.original.status ? 'success' : 'warning'"
            variant="subtle"
            :label="row.original.status ? t('panel.reviews.approved', 'Approved') : t('panel.reviews.pending', 'Pending')"
          />
        </template>
        <template #createdAt-cell="{ row }">
          {{ formatDate(row.original.createdAt) }}
        </template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton
              v-if="!row.original.status"
              icon="i-heroicons-check"
              variant="ghost"
              color="success"
              size="sm"
              :title="t('panel.reviews.approve', 'Approve')"
              @click="updateStatus(row.original.id, true)"
            />
            <UButton
              v-else
              icon="i-heroicons-x-mark"
              variant="ghost"
              color="warning"
              size="sm"
              :title="t('panel.reviews.reject', 'Reject')"
              @click="updateStatus(row.original.id, false)"
            />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteReview(row.original.id)" />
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
  { label: t('panel.reviews.approved', 'Approved'), value: '1' },
  { label: t('panel.reviews.pending', 'Pending'), value: '0' },
]

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    if (statusFilter.value) params.set('status', statusFilter.value)
    return `/api/panel/catalog/reviews?${params.toString()}`
  }),
)

const items = computed(() => data.value?.data || [])
const total = computed(() => data.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'productName', header: t('panel.reviews.product', 'Product') },
  { accessorKey: 'author', header: t('panel.reviews.author', 'Author') },
  { accessorKey: 'rating', header: t('panel.reviews.rating', 'Rating') },
  { accessorKey: 'text', header: t('panel.reviews.text', 'Review') },
  { accessorKey: 'status', header: t('panel.reviews.status', 'Status') },
  { accessorKey: 'createdAt', header: t('panel.reviews.date', 'Date') },
  { accessorKey: 'actions', header: '' },
]

watch([search, statusFilter], () => { page.value = 1 })

async function updateStatus(id: number, status: boolean) {
  try {
    await $fetch(`/api/panel/catalog/reviews/${id}`, { method: 'PUT', body: { status } })
    refresh()
  } catch (err) { console.error(err) }
}

async function deleteReview(id: number) {
  try {
    await $fetch(`/api/panel/catalog/reviews/${id}`, { method: 'DELETE' })
    refresh()
  } catch (err) { console.error(err) }
}

function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
</script>
