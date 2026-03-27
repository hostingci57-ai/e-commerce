<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.banners.title', 'Banners') }}</h2>
      <UButton :label="t('panel.banners.add', 'Add Banner')" icon="i-heroicons-plus" to="/panel/design/banners/create" />
    </div>

    <UCard>
      <UTable :data="items" :columns="columns" :loading="loading">
        <template #status-cell="{ row }">
          <UBadge :color="row.original.status ? 'success' : 'error'" variant="subtle" :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')" />
        </template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" :to="`/panel/design/banners/${row.original.id}`" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteItem(row.original.id)" />
          </div>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()

const { data, pending: loading, refresh } = await useApi<any>('/api/panel/design/banners')
const items = computed(() => data.value?.data || [])

const columns = [
  { accessorKey: 'name', header: t('panel.banners.name', 'Name') },
  { accessorKey: 'imagesCount', header: t('panel.banners.images', 'Images') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/design/banners/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
