<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.categories.create', 'Create Category') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/catalog/categories" />
    </div>

    <UForm :state="form" :validate="validate" @submit="onSubmit">
      <UTabs :items="tabs" class="w-full">
        <template #general>
          <UCard class="mt-4">
            <UTabs :items="languageTabs">
              <template v-for="lang in languages" :key="lang.code" #[lang.code]>
                <div class="space-y-4 mt-4">
                  <UFormField :label="t('panel.categories.name', 'Category Name')" :name="`descriptions.${lang.code}.name`" required>
                    <UInput v-model="form.descriptions[lang.code].name" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.categories.description', 'Description')">
                    <UTextarea v-model="form.descriptions[lang.code].description" :rows="4" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.categories.metaTitle', 'Meta Title')">
                    <UInput v-model="form.descriptions[lang.code].metaTitle" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.categories.metaDescription', 'Meta Description')">
                    <UTextarea v-model="form.descriptions[lang.code].metaDescription" :rows="2" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.categories.metaKeyword', 'Meta Keywords')">
                    <UInput v-model="form.descriptions[lang.code].metaKeyword" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.categories.slug', 'SEO Slug')">
                    <UInput v-model="form.descriptions[lang.code].slug" class="w-full" />
                  </UFormField>
                </div>
              </template>
            </UTabs>
          </UCard>
        </template>

        <template #data>
          <UCard class="mt-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <UFormField :label="t('panel.categories.parent', 'Parent Category')" name="parentId">
                <USelect v-model="form.parentId" :items="parentOptions" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.categories.image', 'Image')" name="image">
                <UInput v-model="form.image" :placeholder="t('panel.imageUrl', 'Image URL')" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.categories.sortOrder', 'Sort Order')" name="sortOrder">
                <UInput v-model.number="form.sortOrder" type="number" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.categories.status', 'Status')" name="status">
                <UToggle v-model="form.status" />
              </UFormField>
            </div>
          </UCard>
        </template>
      </UTabs>

      <div class="flex justify-end gap-3 mt-6">
        <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/catalog/categories" />
        <UButton type="submit" :label="t('panel.save', 'Save')" :loading="saving" icon="i-heroicons-check" />
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const router = useRouter()
const { locales } = useLanguages()
const languages = computed(() => locales.value || [])

const tabs = [
  { label: t('panel.categories.tabGeneral', 'General'), value: 'general', slot: 'general' },
  { label: t('panel.categories.tabData', 'Data'), value: 'data', slot: 'data' },
]

const languageTabs = computed(() =>
  languages.value.map(l => ({ label: l.nativeName || l.name, value: l.code, slot: l.code })),
)

const form = reactive({
  parentId: null as number | null,
  image: '',
  sortOrder: 0,
  status: true,
  descriptions: {} as Record<string, { name: string; description: string; metaTitle: string; metaDescription: string; metaKeyword: string; slug: string }>,
})

watch(languages, () => {
  for (const lang of languages.value) {
    if (!form.descriptions[lang.code]) {
      form.descriptions[lang.code] = { name: '', description: '', metaTitle: '', metaDescription: '', metaKeyword: '', slug: '' }
    }
  }
}, { immediate: true })

const { data: parentData } = await useApi<Array<{ id: number; name: string; level: number }>>('/api/panel/catalog/categories/tree')
const parentOptions = computed(() => {
  const items = parentData.value?.data || []
  return [
    { label: t('panel.categories.noParent', '-- No Parent --'), value: null },
    ...items.map(c => ({ label: `${'—'.repeat(c.level || 0)} ${c.name}`, value: c.id })),
  ]
})

const saving = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  const defaultLang = languages.value[0]?.code
  if (defaultLang && !state.descriptions[defaultLang]?.name) {
    errors.push({ name: `descriptions.${defaultLang}.name`, message: t('validation.required', 'Required') })
  }
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    await $fetch('/api/panel/catalog/categories', { method: 'POST', body: form })
    router.push('/panel/catalog/categories')
  } catch (err) {
    console.error('Save failed:', err)
  } finally {
    saving.value = false
  }
}
</script>
