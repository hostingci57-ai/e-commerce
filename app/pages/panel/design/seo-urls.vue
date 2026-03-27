<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.seoUrls.title', 'SEO URLs') }}</h2>
      <UButton :label="t('panel.seoUrls.add', 'Add SEO URL')" icon="i-heroicons-plus" @click="openModal()" />
    </div>

    <UCard>
      <div class="flex flex-col sm:flex-row gap-3 mb-4">
        <UInput v-model="search" :placeholder="t('panel.seoUrls.search', 'Search URLs...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
      </div>

      <UTable :data="items" :columns="columns" :loading="loading">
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
      <template #header>
        <h3 class="font-semibold">{{ editing ? t('panel.seoUrls.edit', 'Edit SEO URL') : t('panel.seoUrls.add', 'Add SEO URL') }}</h3>
      </template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.seoUrls.query', 'Query')" required>
            <UInput v-model="seoForm.query" placeholder="product_id=123" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.seoUrls.keyword', 'Keyword / Slug')" required>
            <UInput v-model="seoForm.keyword" placeholder="my-product-name" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.seoUrls.languageId', 'Language')">
            <USelect v-model="seoForm.languageId" :items="languageOptions" class="w-full" />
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
const { locales } = useLanguages()

const search = ref('')
const page = ref(1)
const limit = 20

const { data, pending: loading, refresh } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams({ page: String(page.value), limit: String(limit) })
    if (search.value) params.set('search', search.value)
    return `/api/panel/design/seo-urls?${params.toString()}`
  }),
)

const items = computed(() => data.value?.data || [])
const total = computed(() => data.value?.meta?.total || 0)

const columns = [
  { accessorKey: 'query', header: t('panel.seoUrls.query', 'Query') },
  { accessorKey: 'keyword', header: t('panel.seoUrls.keyword', 'Keyword') },
  { accessorKey: 'languageName', header: t('panel.seoUrls.language', 'Language') },
  { accessorKey: 'actions', header: '' },
]

const languageOptions = computed(() =>
  (locales.value || []).map(l => ({ label: l.name, value: l.id })),
)

watch(search, () => { page.value = 1 })

const modalOpen = ref(false)
const editing = ref<any>(null)
const saving = ref(false)
const seoForm = reactive({ query: '', keyword: '', languageId: null as number | null })

function openModal(item?: any) {
  editing.value = item || null
  seoForm.query = item?.query || ''
  seoForm.keyword = item?.keyword || ''
  seoForm.languageId = item?.languageId || (locales.value[0]?.id ?? null)
  modalOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const url = editing.value ? `/api/panel/design/seo-urls/${editing.value.id}` : '/api/panel/design/seo-urls'
    await $fetch(url, { method: editing.value ? 'PUT' : 'POST', body: seoForm })
    modalOpen.value = false
    refresh()
  } catch (err) { console.error(err) } finally { saving.value = false }
}

async function deleteItem(id: number) {
  try { await $fetch(`/api/panel/design/seo-urls/${id}`, { method: 'DELETE' }); refresh() } catch (err) { console.error(err) }
}
</script>
