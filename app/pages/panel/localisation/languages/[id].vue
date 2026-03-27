<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.languages.edit', 'Edit Language') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/localisation/languages" />
    </div>

    <div v-if="loadingItem" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <template v-else>
      <!-- Language Info -->
      <UForm :state="form" @submit="saveLanguage">
        <UCard>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <UFormField :label="t('panel.languages.name', 'Name')" required><UInput v-model="form.name" class="w-full" /></UFormField>
            <UFormField :label="t('panel.languages.code', 'Code')" required><UInput v-model="form.code" class="w-full" /></UFormField>
            <UFormField :label="t('panel.languages.nativeName', 'Native Name')"><UInput v-model="form.nativeName" class="w-full" /></UFormField>
            <UFormField :label="t('panel.languages.locale', 'Locale')"><UInput v-model="form.locale" class="w-full" /></UFormField>
            <UFormField :label="t('panel.languages.image', 'Flag')"><UInput v-model="form.image" class="w-full" /></UFormField>
            <UFormField :label="t('panel.languages.sortOrder', 'Sort Order')"><UInput v-model.number="form.sortOrder" type="number" class="w-full" /></UFormField>
            <UFormField :label="t('panel.languages.status', 'Status')"><UToggle v-model="form.status" /></UFormField>
          </div>
          <div class="flex justify-end mt-4">
            <UButton type="submit" :label="t('panel.save', 'Save')" :loading="savingLang" />
          </div>
        </UCard>
      </UForm>

      <!-- Translations -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="font-semibold">{{ t('panel.languages.translations', 'Translations') }}</h3>
            <UButton :label="t('panel.languages.addTranslation', 'Add')" icon="i-heroicons-plus" size="sm" @click="addTranslation" />
          </div>
        </template>

        <div class="flex gap-3 mb-4">
          <UInput v-model="translationSearch" :placeholder="t('panel.languages.searchTranslations', 'Search key...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
        </div>

        <div class="space-y-2 max-h-[500px] overflow-y-auto">
          <div v-for="(tr, idx) in filteredTranslations" :key="idx" class="flex items-center gap-2">
            <UInput v-model="tr.key" placeholder="panel.nav.dashboard" class="w-1/3" size="sm" />
            <UInput v-model="tr.value" :placeholder="t('panel.languages.translationValue', 'Translation')" class="flex-1" size="sm" />
            <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="xs" @click="removeTranslation(idx)" />
          </div>
          <p v-if="!filteredTranslations.length" class="text-gray-400 text-sm text-center py-4">
            {{ t('panel.languages.noTranslations', 'No translations found') }}
          </p>
        </div>

        <div class="flex justify-end mt-4">
          <UButton :label="t('panel.languages.saveTranslations', 'Save Translations')" :loading="savingTranslations" @click="saveTranslations" />
        </div>
      </UCard>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const route = useRoute()
const itemId = route.params.id as string

const form = reactive({ name: '', code: '', nativeName: '', locale: '', image: '', sortOrder: 0, status: true })

const { data: itemData, pending: loadingItem } = await useApi<any>(`/api/panel/localisation/languages/${itemId}`)

watch(itemData, (data) => {
  if (data?.data) {
    const l = data.data.language || data.data
    Object.assign(form, { name: l.name || '', code: l.code || '', nativeName: l.nativeName || '', locale: l.locale || '', image: l.image || '', sortOrder: l.sortOrder || 0, status: l.status ?? true })
    if (data.data.translations) {
      translations.value = Object.entries(data.data.translations).map(([key, value]) => ({ key, value: value as string }))
    }
  }
}, { immediate: true })

const savingLang = ref(false)
async function saveLanguage() {
  savingLang.value = true
  try { await $fetch(`/api/panel/localisation/languages/${itemId}`, { method: 'PUT', body: form }) } catch (err) { console.error(err) } finally { savingLang.value = false }
}

// Translations
const translations = ref<Array<{ key: string; value: string }>>([])
const translationSearch = ref('')

const filteredTranslations = computed(() => {
  if (!translationSearch.value) return translations.value
  const q = translationSearch.value.toLowerCase()
  return translations.value.filter(tr => tr.key.toLowerCase().includes(q) || tr.value.toLowerCase().includes(q))
})

function addTranslation() { translations.value.unshift({ key: '', value: '' }) }
function removeTranslation(idx: number) { translations.value.splice(idx, 1) }

const savingTranslations = ref(false)
async function saveTranslations() {
  savingTranslations.value = true
  try {
    const data: Record<string, string> = {}
    for (const tr of translations.value) { if (tr.key) data[tr.key] = tr.value }
    await $fetch(`/api/panel/localisation/languages/${itemId}/translations`, { method: 'PUT', body: { translations: data } })
  } catch (err) { console.error(err) } finally { savingTranslations.value = false }
}
</script>
