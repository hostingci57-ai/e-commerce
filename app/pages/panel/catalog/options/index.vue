<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.options.title', 'Options') }}</h2>
      <UButton :label="t('panel.options.add', 'Add Option')" icon="i-heroicons-plus" @click="openModal()" />
    </div>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.options.search', 'Search options...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
        <USelect v-model="typeFilter" :items="typeOptions" class="w-40" />
      </div>

      <UTable :data="items" :columns="columns" :loading="loading">
        <template #type-cell="{ row }">
          <UBadge variant="subtle" :label="row.original.type" />
        </template>
        <template #actions-cell="{ row }">
          <div class="flex items-center gap-1">
            <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" @click="openModal(row.original)" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteOption(row.original.id)" />
          </div>
        </template>
      </UTable>

      <div class="flex items-center justify-between mt-4 px-2">
        <span class="text-sm text-gray-500">{{ t('panel.total', 'Total: {count}', { count: total }) }}</span>
        <UPagination v-model="page" :total="total" :items-per-page="limit" />
      </div>
    </UCard>

    <!-- Option Modal -->
    <UModal v-model:open="modalOpen" :title="editing ? t('panel.options.edit', 'Edit Option') : t('panel.options.add', 'Add Option')">
      <template #header>
        <h3 class="font-semibold">{{ editing ? t('panel.options.edit', 'Edit Option') : t('panel.options.add', 'Add Option') }}</h3>
      </template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.options.type', 'Type')">
            <USelect v-model="optionForm.type" :items="optionTypes" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.options.sortOrder', 'Sort Order')">
            <UInput v-model.number="optionForm.sortOrder" type="number" class="w-full" />
          </UFormField>
          <div v-for="lang in languages" :key="lang.code">
            <h4 class="text-sm font-medium text-gray-500 mb-2">{{ lang.nativeName || lang.name }}</h4>
            <UFormField :label="t('panel.options.name', 'Name')">
              <UInput v-model="optionForm.descriptions[lang.code].name" class="w-full" />
            </UFormField>
          </div>

          <!-- Option Values -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-medium">{{ t('panel.options.values', 'Option Values') }}</h4>
              <UButton :label="t('panel.options.addValue', 'Add Value')" variant="outline" size="xs" icon="i-heroicons-plus" @click="addOptionValue" />
            </div>
            <div class="space-y-3">
              <div v-for="(val, idx) in optionForm.values" :key="idx" class="border rounded-lg p-3 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-sm font-medium text-gray-500">#{{ idx + 1 }}</span>
                  <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="xs" @click="optionForm.values.splice(idx, 1)" />
                </div>
                <UFormField :label="t('panel.options.image', 'Image')">
                  <UInput v-model="val.image" class="w-full" />
                </UFormField>
                <UFormField :label="t('panel.options.sortOrder', 'Sort Order')">
                  <UInput v-model.number="val.sortOrder" type="number" class="w-full" />
                </UFormField>
                <div v-for="lang in languages" :key="`val-${lang.code}-${idx}`">
                  <UFormField :label="`${lang.nativeName || lang.name} - ${t('panel.options.name', 'Name')}`">
                    <UInput v-model="val.descriptions[lang.code].name" class="w-full" />
                  </UFormField>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" @click="modalOpen = false" />
          <UButton :label="t('panel.save', 'Save')" :loading="saving" @click="saveOption" />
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

const search = ref('')
const typeFilter = ref('')
const page = ref(1)
const limit = 20

const typeOptions = [
  { label: t('panel.options.allTypes', 'All Types'), value: 'all' },
  { label: 'Select', value: 'select' },
  { label: 'Radio', value: 'radio' },
  { label: 'Checkbox', value: 'checkbox' },
  { label: 'Text', value: 'text' },
  { label: 'Textarea', value: 'textarea' },
  { label: 'Date', value: 'date' },
  { label: 'Time', value: 'time' },
  { label: 'File', value: 'file' },
]

const optionTypes = typeOptions.filter(o => o.value !== '')

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    if (typeFilter.value) params.set('type', typeFilter.value)
    return `/api/catalog/options?${params.toString()}`
  }),
)

const items = computed(() => data.value?.data || [])
const total = computed(() => data.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'name', header: t('panel.options.name', 'Name') },
  { accessorKey: 'type', header: t('panel.options.type', 'Type') },
  { accessorKey: 'sortOrder', header: t('panel.sortOrder', 'Sort Order') },
  { accessorKey: 'actions', header: '' },
]

watch([search, typeFilter], () => { page.value = 1 })

// Modal
const modalOpen = ref(false)
const editing = ref<any>(null)
const saving = ref(false)

const createDescriptions = () => {
  const d: Record<string, { name: string }> = {}
  if (!languages.value?.length) return d
  for (const l of languages.value) d[l.code] = { name: '' }
  return d
}

const optionForm = reactive({
  type: 'select',
  sortOrder: 0,
  descriptions: createDescriptions(),
  values: [] as Array<{ image: string; sortOrder: number; descriptions: Record<string, { name: string }> }>,
})

function addOptionValue() {
  optionForm.values.push({ image: '', sortOrder: optionForm.values.length, descriptions: createDescriptions() })
}

function openModal(item?: any) {
  editing.value = item || null
  optionForm.type = item?.type || 'select'
  optionForm.sortOrder = item?.sortOrder || 0
  optionForm.descriptions = createDescriptions()
  optionForm.values = []
  if (item?.descriptions) {
    for (const desc of item.descriptions) {
      const lang = languages.value.find(l => l.id === desc.languageId)
      if (lang) optionForm.descriptions[lang.code] = { name: desc.name || '' }
    }
  }
  if (item?.values) {
    for (const val of item.values) {
      const descs = createDescriptions()
      if (val.descriptions) {
        for (const desc of val.descriptions) {
          const lang = languages.value.find(l => l.id === desc.languageId)
          if (lang) descs[lang.code] = { name: desc.name || '' }
        }
      }
      optionForm.values.push({ image: val.image || '', sortOrder: val.sortOrder || 0, descriptions: descs })
    }
  }
  modalOpen.value = true
}

async function saveOption() {
  saving.value = true
  try {
    const url = editing.value ? `/api/catalog/options/${editing.value.id}` : '/api/catalog/options'
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body: optionForm })
    modalOpen.value = false
    refresh()
  } catch (err) { console.error('Save failed:', err) } finally { saving.value = false }
}

async function deleteOption(id: number) {
  try {
    await $fetch(`/api/catalog/options/${id}`, { method: 'DELETE' })
    refresh()
  } catch (err) { console.error('Delete failed:', err) }
}
</script>
