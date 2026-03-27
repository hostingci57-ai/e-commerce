<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.currencies.title', 'Currencies') }}</h2>
      <UButton :label="t('panel.currencies.add', 'Add Currency')" icon="i-heroicons-plus" @click="openModal()" />
    </div>

    <UCard>
      <UTable :data="items" :columns="columns" :loading="loading">
        <template #status-cell="{ row }">
          <UBadge :color="row.original.status ? 'success' : 'error'" variant="subtle" :label="row.original.status ? t('panel.active', 'Active') : t('panel.inactive', 'Inactive')" />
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
      <template #header><h3 class="font-semibold">{{ editing ? t('panel.currencies.edit', 'Edit') : t('panel.currencies.add', 'Add') }}</h3></template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.currencies.titleField', 'Title')" required><UInput v-model="form.title" class="w-full" /></UFormField>
          <UFormField :label="t('panel.currencies.code', 'Code')" required><UInput v-model="form.code" placeholder="USD" class="w-full" /></UFormField>
          <UFormField :label="t('panel.currencies.symbolLeft', 'Symbol Left')"><UInput v-model="form.symbolLeft" placeholder="$" class="w-full" /></UFormField>
          <UFormField :label="t('panel.currencies.symbolRight', 'Symbol Right')"><UInput v-model="form.symbolRight" class="w-full" /></UFormField>
          <UFormField :label="t('panel.currencies.decimalPlace', 'Decimal Places')"><UInput v-model.number="form.decimalPlace" type="number" class="w-full" /></UFormField>
          <UFormField :label="t('panel.currencies.value', 'Value')"><UInput v-model.number="form.value" type="number" step="0.0001" class="w-full" /></UFormField>
          <UFormField :label="t('panel.currencies.status', 'Status')"><UToggle v-model="form.status" /></UFormField>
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

const { data, pending: loading, refresh } = await useApi<any>('/api/panel/localisation/currencies')
const items = computed(() => data.value?.data || [])

const columns = [
  { accessorKey: 'title', header: t('panel.currencies.titleField', 'Title') },
  { accessorKey: 'code', header: t('panel.currencies.code', 'Code') },
  { accessorKey: 'symbolLeft', header: t('panel.currencies.symbol', 'Symbol') },
  { accessorKey: 'value', header: t('panel.currencies.value', 'Value') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

const modalOpen = ref(false)
const editing = ref<any>(null)
const saving = ref(false)
const form = reactive({ title: '', code: '', symbolLeft: '', symbolRight: '', decimalPlace: 2, value: 1, status: true })

function openModal(item?: any) {
  editing.value = item || null
  Object.assign(form, { title: item?.title || '', code: item?.code || '', symbolLeft: item?.symbolLeft || '', symbolRight: item?.symbolRight || '', decimalPlace: item?.decimalPlace ?? 2, value: item?.value ?? 1, status: item?.status ?? true })
  modalOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const url = editing.value ? `/api/panel/localisation/currencies/${editing.value.id}` : '/api/panel/localisation/currencies'
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body: form })
    modalOpen.value = false; refresh()
  } catch (err) { console.error(err) } finally { saving.value = false }
}

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/localisation/currencies/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
