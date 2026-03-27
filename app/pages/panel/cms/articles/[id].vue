<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.articles.edit', 'Edit Article') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/cms/articles" />
    </div>

    <div v-if="loadingItem" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <UForm v-else :state="form" :validate="validate" @submit="onSubmit">
      <UCard>
        <UTabs :items="languageTabs">
          <template v-for="lang in languages" :key="lang.code" #[lang.code]>
            <div class="space-y-4 mt-4">
              <UFormField :label="t('panel.articles.articleTitle', 'Title')" required>
                <UInput v-model="form.descriptions[lang.code].title" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.articles.description', 'Description')">
                <UTextarea v-model="form.descriptions[lang.code].description" :rows="3" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.articles.content', 'Content')">
                <UTextarea v-model="form.descriptions[lang.code].content" :rows="10" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.articles.metaTitle', 'Meta Title')">
                <UInput v-model="form.descriptions[lang.code].metaTitle" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.articles.metaDescription', 'Meta Description')">
                <UTextarea v-model="form.descriptions[lang.code].metaDescription" :rows="2" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.articles.slug', 'SEO Slug')">
                <UInput v-model="form.descriptions[lang.code].slug" class="w-full" />
              </UFormField>
            </div>
          </template>
        </UTabs>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t">
          <UFormField :label="t('panel.articles.topic', 'Topic')">
            <USelect v-model="form.topicId" :items="topicOptions" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.articles.image', 'Image')">
            <UInput v-model="form.image" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.articles.sortOrder', 'Sort Order')">
            <UInput v-model.number="form.sortOrder" type="number" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.articles.status', 'Status')">
            <UToggle v-model="form.status" />
          </UFormField>
        </div>
      </UCard>

      <div class="flex justify-end gap-3 mt-6">
        <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/cms/articles" />
        <UButton type="submit" :label="t('panel.save', 'Save')" :loading="saving" icon="i-heroicons-check" />
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { locales } = useLanguages()
const itemId = route.params.id as string
const languages = computed(() => locales.value || [])
const languageTabs = computed(() => languages.value.map(l => ({ label: l.nativeName || l.name, value: l.code, slot: l.code })))

const form = reactive({
  topicId: null as number | null, image: '', sortOrder: 0, status: true,
  descriptions: {} as Record<string, { title: string; description: string; content: string; metaTitle: string; metaDescription: string; slug: string }>,
})

watch(languages, () => {
  for (const lang of languages.value) {
    if (!form.descriptions[lang.code]) form.descriptions[lang.code] = { title: '', description: '', content: '', metaTitle: '', metaDescription: '', slug: '' }
  }
}, { immediate: true })

const { data: itemData, pending: loadingItem } = await useApi<any>(`/api/panel/cms/articles/${itemId}`)

watch(itemData, (data) => {
  if (data?.data) {
    const a = data.data
    form.topicId = a.topicId; form.image = a.image || ''; form.sortOrder = a.sortOrder || 0; form.status = a.status ?? true
    if (a.descriptions) {
      for (const desc of a.descriptions) {
        const lang = languages.value.find(l => l.id === desc.languageId)
        if (lang) form.descriptions[lang.code] = { title: desc.title || '', description: desc.description || '', content: desc.content || '', metaTitle: desc.metaTitle || '', metaDescription: desc.metaDescription || '', slug: desc.slug || '' }
      }
    }
  }
}, { immediate: true })

const { data: topicData } = await useApi<any>('/api/panel/cms/topics/list')
const topicOptions = computed(() => {
  const items = topicData.value?.data || []
  return [{ label: t('panel.none', '-- None --'), value: null }, ...items.map((tp: any) => ({ label: tp.name, value: tp.id }))]
})

const saving = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  const defaultLang = languages.value[0]?.code
  if (defaultLang && !state.descriptions[defaultLang]?.title) errors.push({ name: `descriptions.${defaultLang}.title`, message: t('validation.required', 'Required') })
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    await $fetch(`/api/panel/cms/articles/${itemId}`, { method: 'PUT', body: form })
    router.push('/panel/cms/articles')
  } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
