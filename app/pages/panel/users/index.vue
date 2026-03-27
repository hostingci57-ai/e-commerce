<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.users.title', 'Users') }}</h2>
      <UButton :label="t('panel.users.add', 'Add User')" icon="i-heroicons-plus" to="/panel/users/create" />
    </div>

    <UCard>
      <div class="flex gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.users.search', 'Search users...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
      </div>

      <UTable :data="items" :columns="columns" :loading="loading">
        <template #name-cell="{ row }">
          {{ row.original.firstName }} {{ row.original.lastName }}
        </template>
        <template #status-cell="{ row }">
          <UBadge :color="row.original.status ? 'success' : 'error'" variant="subtle" :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')" />
        </template>
        <template #role-cell="{ row }">
          <UBadge variant="subtle" :label="row.original.isSuperAdmin ? 'Super Admin' : (row.original.groupName || 'Admin')" />
        </template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" :to="`/panel/users/${row.original.id}`" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteItem(row.original.id)" :disabled="row.original.isSuperAdmin" />
          </div>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })
const { t } = useI18n()
const search = ref('')

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams()
    if (search.value) params.set('search', search.value)
    return `/api/panel/users?${params.toString()}`
  }),
)
const items = computed(() => data.value?.data || [])

const columns = [
  { accessorKey: 'name', header: t('panel.users.name', 'Name') },
  { accessorKey: 'username', header: t('panel.users.username', 'Username') },
  { accessorKey: 'email', header: t('panel.users.email', 'Email') },
  { accessorKey: 'role', header: t('panel.users.role', 'Role') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/users/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
