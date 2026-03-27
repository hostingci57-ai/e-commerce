<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.countries.title', 'Countries') }}</h2>
      <UButton :label="t('panel.countries.add', 'Add Country')" icon="i-heroicons-plus" @click="openModal()" />
    </div>

    <UCard>
      <div class="flex gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.countries.search', 'Search countries...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
      </div>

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

      <div class="flex items-center justify-between mt-4 px-2">
        <span class="text-sm text-gray-500">{{ t('panel.total', 'Total: {count}', { count: total }) }}</span>
        <UPagination v-model="page" :total="total" :items-per-page="limit" />
      </div>
    </UCard>

    <UModal v-model:open="modalOpen">
      <template #header><h3 class="font-semibold">{{ editing ? t('panel.countries.edit', 'Edit') : t('panel.countries.add', 'Add') }}</h3></template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.countries.name', 'Name')" required><UInput v-model="form.name" class="w-full" /></UFormField>
          <UFormField :label="t('panel.countries.isoCode2', 'ISO Code (2)')"><UInput v-model="form.isoCode2" maxlength="2" class="w-full" /></UFormField>
          <UFormField :label="t('panel.countries.isoCode3', 'ISO Code (3)')"><UInput v-model="form.isoCode3" maxlength="3" class="w-full" /></UFormField>
          <UFormField :label="t('panel.countries.postcodeRequired', 'Postcode Required')"><UToggle v-model="form.postcodeRequired" /></UFormField>
          <UFormField :label="t('panel.countries.status', 'Status')"><UToggle v-model="form.status" /></UFormField>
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
const search = ref('')
const page = ref(1)
const limit = 20

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    return `/api/panel/localisation/countries?${params.toString()}`
  }),
)
const items = computed(() => data.value?.data || [])
const total = computed(() => data.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'name', header: t('panel.countries.name', 'Name') },
  { accessorKey: 'isoCode2', header: t('panel.countries.isoCode2', 'ISO-2') },
  { accessorKey: 'isoCode3', header: t('panel.countries.isoCode3', 'ISO-3') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

watch(search, () => { page.value = 1 })

const modalOpen = ref(false)
const editing = ref<any>(null)
const saving = ref(false)
const form = reactive({ name: '', isoCode2: '', isoCode3: '', postcodeRequired: false, status: true })

function openModal(item?: any) {
  editing.value = item || null
  Object.assign(form, { name: item?.name || '', isoCode2: item?.isoCode2 || '', isoCode3: item?.isoCode3 || '', postcodeRequired: item?.postcodeRequired ?? false, status: item?.status ?? true })
  modalOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const url = editing.value ? `/api/panel/localisation/countries/${editing.value.id}` : '/api/panel/localisation/countries'
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body: form })
    modalOpen.value = false; refresh()
  } catch (err) { console.error(err) } finally { saving.value = false }
}

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/localisation/countries/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
