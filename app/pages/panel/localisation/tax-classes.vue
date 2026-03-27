<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.taxClasses.title', 'Tax Classes') }}</h2>
      <UButton :label="t('panel.taxClasses.add', 'Add Tax Class')" icon="i-heroicons-plus" @click="openModal()" />
    </div>

    <UCard>
      <UTable :data="items" :columns="columns" :loading="loading">
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" @click="openModal(row.original)" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteItem(row.original.id)" />
          </div>
        </template>
      </UTable>
    </UCard>

    <UModal v-model:open="modalOpen">
      <template #header><h3 class="font-semibold">{{ editing ? t('panel.taxClasses.edit', 'Edit') : t('panel.taxClasses.add', 'Add') }}</h3></template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.taxClasses.title', 'Title')" required><UInput v-model="form.title" class="w-full" /></UFormField>
          <UFormField :label="t('panel.taxClasses.description', 'Description')"><UTextarea v-model="form.description" :rows="3" class="w-full" /></UFormField>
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

const { data, pending: loading, refresh } = await useApi<any>('/api/panel/localisation/tax-classes')
const items = computed(() => data.value?.data || [])

const columns = [
  { accessorKey: 'title', header: t('panel.taxClasses.title', 'Title') },
  { accessorKey: 'description', header: t('panel.taxClasses.description', 'Description') },
  { accessorKey: 'actions', header: '' },
]

const modalOpen = ref(false)
const editing = ref<any>(null)
const saving = ref(false)
const form = reactive({ title: '', description: '' })

function openModal(item?: any) {
  editing.value = item || null
  form.title = item?.title || ''; form.description = item?.description || ''
  modalOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const url = editing.value ? `/api/panel/localisation/tax-classes/${editing.value.id}` : '/api/panel/localisation/tax-classes'
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body: form })
    modalOpen.value = false; refresh()
  } catch (err) { console.error(err) } finally { saving.value = false }
}

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/localisation/tax-classes/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
