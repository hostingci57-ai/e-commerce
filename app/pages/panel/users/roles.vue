<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.roles.title', 'Roles & Permissions') }}</h2>
      <UButton :label="t('panel.roles.add', 'Add Role')" icon="i-heroicons-plus" @click="openModal()" />
    </div>

    <UCard>
      <UTable :data="items" :columns="columns" :loading="loading">
        <template #permissions-cell="{ row }">
          <span class="text-sm text-gray-500">
            {{ Object.keys(row.original.permissions || {}).length }} {{ t('panel.roles.permissions', 'permissions') }}
          </span>
        </template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" @click="openModal(row.original)" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteItem(row.original.id)" />
          </div>
        </template>
      </UTable>
    </UCard>

    <UModal v-model:open="modalOpen">
      <template #header>
        <h3 class="font-semibold">{{ editing ? t('panel.roles.edit', 'Edit Role') : t('panel.roles.add', 'Add Role') }}</h3>
      </template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.roles.name', 'Role Name')" required>
            <UInput v-model="roleForm.name" class="w-full" />
          </UFormField>

          <div>
            <h4 class="font-medium mb-3">{{ t('panel.roles.permissions', 'Permissions') }}</h4>
            <div class="space-y-3 max-h-80 overflow-y-auto">
              <div v-for="group in permissionGroups" :key="group.name">
                <h5 class="text-sm font-medium text-gray-500 mb-2">{{ group.name }}</h5>
                <div class="grid grid-cols-2 gap-2">
                  <label v-for="perm in group.permissions" :key="perm.value" class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" :value="perm.value" v-model="roleForm.permissions" class="rounded">
                    <span class="text-sm">{{ perm.label }}</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" @click="modalOpen = false" />
          <UButton :label="t('panel.save', 'Save')" :loading="saving" @click="save" />
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })
const { t } = useI18n()

const { data, pending: loading, refresh } = await useApi<any>('/api/panel/users/groups')
const items = computed(() => data.value?.data || [])

const columns = [
  { accessorKey: 'name', header: t('panel.roles.name', 'Name') },
  { accessorKey: 'permissions', header: t('panel.roles.permissions', 'Permissions') },
  { accessorKey: 'actions', header: '' },
]

const permissionGroups = [
  { name: 'Catalog', permissions: [
    { label: 'View', value: 'catalog:view' }, { label: 'Create', value: 'catalog:create' },
    { label: 'Edit', value: 'catalog:edit' }, { label: 'Delete', value: 'catalog:delete' },
  ]},
  { name: 'Orders', permissions: [
    { label: 'View', value: 'order:view' }, { label: 'Create', value: 'order:create' },
    { label: 'Edit', value: 'order:edit' }, { label: 'Delete', value: 'order:delete' },
  ]},
  { name: 'Customers', permissions: [
    { label: 'View', value: 'customer:view' }, { label: 'Create', value: 'customer:create' },
    { label: 'Edit', value: 'customer:edit' }, { label: 'Delete', value: 'customer:delete' },
  ]},
  { name: 'Marketing', permissions: [
    { label: 'View', value: 'marketing:view' }, { label: 'Create', value: 'marketing:create' },
    { label: 'Edit', value: 'marketing:edit' }, { label: 'Delete', value: 'marketing:delete' },
  ]},
  { name: 'CMS', permissions: [
    { label: 'View', value: 'cms:view' }, { label: 'Create', value: 'cms:create' },
    { label: 'Edit', value: 'cms:edit' }, { label: 'Delete', value: 'cms:delete' },
  ]},
  { name: 'Design', permissions: [
    { label: 'View', value: 'design:view' }, { label: 'Edit', value: 'design:edit' },
  ]},
  { name: 'Settings', permissions: [
    { label: 'View', value: 'settings:view' }, { label: 'Edit', value: 'settings:edit' },
  ]},
  { name: 'Users', permissions: [
    { label: 'View', value: 'user:view' }, { label: 'Create', value: 'user:create' },
    { label: 'Edit', value: 'user:edit' }, { label: 'Delete', value: 'user:delete' },
  ]},
  { name: 'Reports', permissions: [
    { label: 'View', value: 'report:view' },
  ]},
  { name: 'Localisation', permissions: [
    { label: 'View', value: 'localisation:view' }, { label: 'Edit', value: 'localisation:edit' },
  ]},
]

const modalOpen = ref(false)
const editing = ref<any>(null)
const saving = ref(false)
const roleForm = reactive({ name: '', permissions: [] as string[] })

function openModal(item?: any) {
  editing.value = item || null
  roleForm.name = item?.name || ''
  roleForm.permissions = item?.permissions ? Object.keys(item.permissions).filter(k => item.permissions[k]) : []
  modalOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const permObj: Record<string, boolean> = {}
    for (const p of roleForm.permissions) permObj[p] = true
    const body = { name: roleForm.name, permissions: permObj }
    const url = editing.value ? `/api/panel/users/groups/${editing.value.id}` : '/api/panel/users/groups'
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body })
    modalOpen.value = false; refresh()
  } catch (err) { console.error(err) } finally { saving.value = false }
}

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/users/groups/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
