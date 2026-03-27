<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.categories.title', 'Categories') }}</h2>
      <UButton
        :label="t('panel.categories.add', 'Add Category')"
        icon="i-heroicons-plus"
        to="/panel/catalog/categories/create"
      />
    </div>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput
          v-model="search"
          :placeholder="t('panel.categories.search', 'Search categories...')"
          icon="i-heroicons-magnifying-glass"
          class="flex-1"
        />
      </div>

      <UTable
        :data="categories"
        :columns="columns"
        :loading="loading"
      >
        <template #name-cell="{ row }">
          <span :style="{ paddingLeft: `${(row.original.level || 0) * 20}px` }">
            {{ row.original.name }}
          </span>
        </template>
        <template #image-cell="{ row }">
          <div class="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded overflow-hidden">
            <img v-if="row.original.image" :src="row.original.image" class="w-full h-full object-cover">
            <UIcon v-else name="i-heroicons-photo" class="w-full h-full p-2 text-gray-400" />
          </div>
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
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" :to="`/panel/catalog/categories/${row.original.id}`" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="confirmDelete(row.original)" />
          </div>
        </template>
      </UTable>

      <div class="flex items-center justify-between mt-4 px-2">
        <span class="text-sm text-gray-500">
          {{ t('panel.total', 'Total: {count}', { count: total }) }}
        </span>
        <UPagination v-model="page" :total="total" :items-per-page="limit" />
      </div>
    </UCard>

    <UModal v-model:open="deleteModalOpen">
      <template #header>
        <h3 class="font-semibold">{{ t('panel.categories.deleteTitle', 'Delete Category') }}</h3>
      </template>
      <template #body>
        <p>{{ t('panel.categories.deleteConfirm', 'Are you sure you want to delete this category?') }}</p>
      </template>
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
const page = ref(1)
const limit = 20

const { data: catData, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    return `/api/panel/catalog/categories?${params.toString()}`
  }),
)

const categories = computed(() => catData.value?.data || [])
const total = computed(() => catData.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'image', header: t('panel.categories.image', 'Image') },
  { accessorKey: 'name', header: t('panel.categories.name', 'Name') },
  { accessorKey: 'sortOrder', header: t('panel.categories.sortOrder', 'Sort Order') },
  { accessorKey: 'status', header: t('panel.categories.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

watch(search, () => { page.value = 1 })

const deleteModalOpen = ref(false)
const deleteTarget = ref<any>(null)
const deleting = ref(false)

function confirmDelete(item: any) {
  deleteTarget.value = item
  deleteModalOpen.value = true
}

async function deleteItem() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/panel/catalog/categories/${deleteTarget.value.id}`, { method: 'DELETE' })
    deleteModalOpen.value = false
    refresh()
  } catch (err) {
    console.error('Delete failed:', err)
  } finally {
    deleting.value = false
  }
}
</script>
