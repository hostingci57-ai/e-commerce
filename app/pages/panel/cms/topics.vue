<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.topics.title', 'Topics') }}</h2>
      <UButton :label="t('panel.topics.add', 'Add Topic')" icon="i-heroicons-plus" @click="openModal()" />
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
      <template #header>
        <h3 class="font-semibold">{{ editing ? t('panel.topics.edit', 'Edit Topic') : t('panel.topics.add', 'Add Topic') }}</h3>
      </template>
      <template #body>
        <div class="space-y-4">
          <div v-for="lang in languages" :key="lang.code">
            <h4 class="text-sm font-medium text-gray-500 mb-2">{{ lang.nativeName || lang.name }}</h4>
            <UFormField :label="t('panel.topics.name', 'Name')">
              <UInput v-model="topicForm.descriptions[lang.code].name" class="w-full" />
            </UFormField>
          </div>
          <UFormField :label="t('panel.topics.sortOrder', 'Sort Order')">
            <UInput v-model.number="topicForm.sortOrder" type="number" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.topics.status', 'Status')">
            <UToggle v-model="topicForm.status" />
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
definePageMeta({ layout: 'panel', middleware: ['admin'] })

const { t } = useI18n()
const { locales } = useLanguages()
const languages = computed(() => locales.value || [])

const { data, pending: loading, refresh } = await useApi<any>('/api/cms/topics')
const items = computed(() => data.value?.data || [])

const columns = [
  { accessorKey: 'name', header: t('panel.topics.name', 'Name') },
  { accessorKey: 'sortOrder', header: t('panel.sortOrder', 'Sort Order') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

const modalOpen = ref(false)
const editing = ref<any>(null)
const saving = ref(false)

const createDescriptions = () => {
  const d: Record<string, { name: string }> = {}
  if (!languages.value?.length) return d
  for (const l of languages.value) d[l.code] = { name: '' }
  return d
}

const topicForm = reactive({ sortOrder: 0, status: true, descriptions: createDescriptions() })

function openModal(item?: any) {
  editing.value = item || null
  topicForm.sortOrder = item?.sortOrder || 0
  topicForm.status = item?.status ?? true
  topicForm.descriptions = createDescriptions()
  if (item?.descriptions) {
    for (const desc of item.descriptions) {
      const lang = languages.value.find(l => l.id === desc.languageId)
      if (lang) topicForm.descriptions[lang.code] = { name: desc.name || '' }
    }
  }
  modalOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const url = editing.value ? `/api/cms/topics/${editing.value.id}` : '/api/cms/topics'
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body: topicForm })
    modalOpen.value = false
    refresh()
  } catch (err) { console.error(err) } finally { saving.value = false }
}

async function deleteItem(id: number) {
  try { await $fetch(`/api/cms/topics/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
