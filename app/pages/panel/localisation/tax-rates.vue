<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.taxRates.title', 'Tax Rates') }}</h2>
      <UButton :label="t('panel.taxRates.add', 'Add Tax Rate')" icon="i-heroicons-plus" @click="openModal()" />
    </div>

    <UCard>
      <UTable :data="items" :columns="columns" :loading="loading">
        <template #rate-cell="{ row }">
          {{ row.original.rate }}{{ row.original.type === 'P' ? '%' : '' }}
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
      <template #header><h3 class="font-semibold">{{ editing ? t('panel.taxRates.edit', 'Edit') : t('panel.taxRates.add', 'Add') }}</h3></template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.taxRates.name', 'Name')" required><UInput v-model="form.name" class="w-full" /></UFormField>
          <UFormField :label="t('panel.taxRates.rate', 'Rate')" required><UInput v-model.number="form.rate" type="number" step="0.01" class="w-full" /></UFormField>
          <UFormField :label="t('panel.taxRates.type', 'Type')">
            <USelect v-model="form.type" :items="[{ label: t('panel.taxRates.percentage', 'Percentage'), value: 'P' }, { label: t('panel.taxRates.fixed', 'Fixed'), value: 'F' }]" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.taxRates.geoZone', 'Geo Zone')">
            <USelect v-model="form.geoZoneId" :items="geoZoneOptions" class="w-full" />
          </UFormField>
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

const { data, pending: loading, refresh } = await useApi<any>('/api/panel/localisation/tax-rates')
const items = computed(() => data.value?.data || [])

const { data: gzData } = await useApi<any>('/api/panel/localisation/geo-zones/list')
const geoZoneOptions = computed(() => {
  const zones = gzData.value?.data || []
  return [{ label: t('panel.none', '-- None --'), value: null }, ...zones.map((z: any) => ({ label: z.name, value: z.id }))]
})

const columns = [
  { accessorKey: 'name', header: t('panel.taxRates.name', 'Name') },
  { accessorKey: 'rate', header: t('panel.taxRates.rate', 'Rate') },
  { accessorKey: 'geoZoneName', header: t('panel.taxRates.geoZone', 'Geo Zone') },
  { accessorKey: 'actions', header: '' },
]

const modalOpen = ref(false)
const editing = ref<any>(null)
const saving = ref(false)
const form = reactive({ name: '', rate: 0, type: 'P', geoZoneId: null as number | null })

function openModal(item?: any) {
  editing.value = item || null
  Object.assign(form, { name: item?.name || '', rate: item?.rate || 0, type: item?.type || 'P', geoZoneId: item?.geoZoneId || null })
  modalOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const url = editing.value ? `/api/panel/localisation/tax-rates/${editing.value.id}` : '/api/panel/localisation/tax-rates'
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body: form })
    modalOpen.value = false; refresh()
  } catch (err) { console.error(err) } finally { saving.value = false }
}

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/localisation/tax-rates/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
