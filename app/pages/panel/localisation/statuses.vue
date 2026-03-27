<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.statuses.title', 'Order Statuses') }}</h2>
      <UButton :label="t('panel.statuses.add', 'Add Status')" icon="i-heroicons-plus" @click="openModal()" />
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
      <template #header><h3 class="font-semibold">{{ editing ? t('panel.statuses.edit', 'Edit') : t('panel.statuses.add', 'Add') }}</h3></template>
      <template #body>
        <div class="space-y-4">
          <div v-for="lang in languages" :key="lang.code">
            <h4 class="text-sm font-medium text-gray-500 mb-1">{{ lang.nativeName || lang.name }}</h4>
            <UFormField :label="t('panel.statuses.name', 'Status Name')">
              <UInput v-model="form.descriptions[lang.code].name" class="w-full" />
            </UFormField>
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
definePageMeta({ layout: 'panel', middleware: ['admin'] })
const { t } = useI18n()
const { locales } = useLanguages()
const languages = computed(() => locales.value || [])

const { data, pending: loading, refresh } = await useApi<any>('/api/localisation/statuses')
const items = computed(() => data.value?.data || [])

const columns = [
  { accessorKey: 'name', header: t('panel.statuses.name', 'Name') },
  { accessorKey: 'actions', header: '' },
]

const createDescriptions = () => {
  const d: Record<string, { name: string }> = {}
  if (!languages.value?.length) return d
  for (const l of languages.value) d[l.code] = { name: '' }
  return d
}

const modalOpen = ref(false)
const editing = ref<any>(null)
const saving = ref(false)
const form = reactive({ descriptions: createDescriptions() })

function openModal(item?: any) {
  editing.value = item || null
  form.descriptions = createDescriptions()
  if (item?.descriptions) {
    for (const desc of item.descriptions) {
      const lang = languages.value.find(l => l.id === desc.languageId)
      if (lang) form.descriptions[lang.code] = { name: desc.name || '' }
    }
  } else if (item?.name) {
    const defaultLang = languages.value[0]?.code
    if (defaultLang) form.descriptions[defaultLang] = { name: item.name }
  }
  modalOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const url = editing.value ? `/api/localisation/statuses/${editing.value.id}` : '/api/localisation/statuses'
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body: form })
    modalOpen.value = false; refresh()
  } catch (err) { console.error(err) } finally { saving.value = false }
}

async function deleteItem(id: number) {
  try { await $fetch(`/api/localisation/statuses/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
