<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.languages.title', 'Languages') }}</h2>
      <UButton :label="t('panel.languages.add', 'Add Language')" icon="i-heroicons-plus" @click="openModal()" />
    </div>

    <UCard>
      <UTable :data="items" :columns="columns" :loading="loading">
        <template #image-cell="{ row }">
          <img v-if="row.original.image" :src="row.original.image" class="w-6 h-4 object-cover rounded" :alt="row.original.code">
          <span v-else class="text-gray-400 text-xs">{{ row.original.code }}</span>
        </template>
        <template #status-cell="{ row }">
          <UBadge :color="row.original.status ? 'success' : 'error'" variant="subtle" :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')" />
        </template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" :to="`/panel/localisation/languages/${row.original.id}`" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteItem(row.original.id)" />
          </div>
        </template>
      </UTable>
    </UCard>

    <!-- Quick Add Modal -->
    <UModal v-model:open="modalOpen">
      <template #header><h3 class="font-semibold">{{ t('panel.languages.add', 'Add Language') }}</h3></template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.languages.name', 'Name')" required><UInput v-model="langForm.name" class="w-full" /></UFormField>
          <UFormField :label="t('panel.languages.code', 'Code')" required><UInput v-model="langForm.code" placeholder="en" class="w-full" /></UFormField>
          <UFormField :label="t('panel.languages.nativeName', 'Native Name')"><UInput v-model="langForm.nativeName" class="w-full" /></UFormField>
          <UFormField :label="t('panel.languages.locale', 'Locale')"><UInput v-model="langForm.locale" placeholder="en_US" class="w-full" /></UFormField>
          <UFormField :label="t('panel.languages.image', 'Flag Image')"><UInput v-model="langForm.image" class="w-full" /></UFormField>
          <UFormField :label="t('panel.languages.sortOrder', 'Sort Order')"><UInput v-model.number="langForm.sortOrder" type="number" class="w-full" /></UFormField>
          <UFormField :label="t('panel.languages.status', 'Status')"><UToggle v-model="langForm.status" /></UFormField>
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

const { data, pending: loading, refresh } = await useApi<any>('/api/panel/localisation/languages')
const items = computed(() => data.value?.data || [])

const columns = [
  { accessorKey: 'image', header: '' },
  { accessorKey: 'name', header: t('panel.languages.name', 'Name') },
  { accessorKey: 'code', header: t('panel.languages.code', 'Code') },
  { accessorKey: 'sortOrder', header: t('panel.sortOrder', 'Sort Order') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

const modalOpen = ref(false)
const saving = ref(false)
const langForm = reactive({ name: '', code: '', nativeName: '', locale: '', image: '', sortOrder: 0, status: true })

function openModal() {
  Object.assign(langForm, { name: '', code: '', nativeName: '', locale: '', image: '', sortOrder: 0, status: true })
  modalOpen.value = true
}

async function save() {
  saving.value = true
  try {
    await $fetch('/api/panel/localisation/languages', { method: 'POST', body: langForm })
    modalOpen.value = false
    refresh()
  } catch (err) { console.error(err) } finally { saving.value = false }
}

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/localisation/languages/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
