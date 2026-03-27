<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold">{{ t('panel.settings.general', 'General Settings') }}</h2>

    <UForm :state="form" @submit="onSubmit">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.settings.storeInfo', 'Store Information') }}</h3></template>
          <div class="space-y-4">
            <UFormField :label="t('panel.settings.storeName', 'Store Name')">
              <UInput v-model="form.store_name" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.storeOwner', 'Store Owner')">
              <UInput v-model="form.store_owner" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.storeEmail', 'Store Email')">
              <UInput v-model="form.store_email" type="email" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.storePhone', 'Store Phone')">
              <UInput v-model="form.store_phone" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.storeAddress', 'Store Address')">
              <UTextarea v-model="form.store_address" :rows="3" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.settings.branding', 'Branding') }}</h3></template>
          <div class="space-y-4">
            <UFormField :label="t('panel.settings.logo', 'Logo URL')">
              <UInput v-model="form.store_logo" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.favicon', 'Favicon URL')">
              <UInput v-model="form.store_favicon" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.metaTitle', 'Meta Title')">
              <UInput v-model="form.meta_title" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.metaDescription', 'Meta Description')">
              <UTextarea v-model="form.meta_description" :rows="2" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.metaKeywords', 'Meta Keywords')">
              <UInput v-model="form.meta_keywords" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.settings.localization', 'Localization') }}</h3></template>
          <div class="space-y-4">
            <UFormField :label="t('panel.settings.defaultLanguage', 'Default Language')">
              <USelect v-model="form.default_language" :items="languageOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.defaultCurrency', 'Default Currency')">
              <USelect v-model="form.default_currency" :items="currencyOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.timezone', 'Timezone')">
              <UInput v-model="form.timezone" placeholder="Europe/Istanbul" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.settings.options', 'Options') }}</h3></template>
          <div class="space-y-4">
            <UFormField :label="t('panel.settings.maintenanceMode', 'Maintenance Mode')">
              <UToggle v-model="form.maintenance" />
            </UFormField>
            <UFormField :label="t('panel.settings.itemsPerPage', 'Items Per Page')">
              <UInput v-model.number="form.items_per_page" type="number" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.allowReviews', 'Allow Reviews')">
              <UToggle v-model="form.allow_reviews" />
            </UFormField>
            <UFormField :label="t('panel.settings.guestCheckout', 'Guest Checkout')">
              <UToggle v-model="form.guest_checkout" />
            </UFormField>
          </div>
        </UCard>
      </div>

      <div class="flex justify-end mt-6">
        <UButton type="submit" :label="t('panel.save', 'Save Settings')" :loading="saving" icon="i-heroicons-check" size="lg" />
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })
const { t } = useI18n()

const form = reactive({
  store_name: '', store_owner: '', store_email: '', store_phone: '', store_address: '',
  store_logo: '', store_favicon: '', meta_title: '', meta_description: '', meta_keywords: '',
  default_language: '', default_currency: '', timezone: 'Europe/Istanbul',
  maintenance: false, items_per_page: 20, allow_reviews: true, guest_checkout: true,
})

const { data: settingsData } = await useApi<any>('/api/panel/settings?group=general')
watch(settingsData, (data) => {
  if (data?.data) {
    const settings = data.data
    for (const [key, value] of Object.entries(settings)) {
      if (key in form) {
        (form as any)[key] = typeof (form as any)[key] === 'boolean' ? value === 'true' || value === true : value
      }
    }
  }
}, { immediate: true })

const { data: langData } = await useApi<any>('/api/panel/localisation/languages/list')
const languageOptions = computed(() => (langData.value?.data || []).map((l: any) => ({ label: l.name, value: l.code })))

const { data: currData } = await useApi<any>('/api/panel/localisation/currencies/list')
const currencyOptions = computed(() => (currData.value?.data || []).map((c: any) => ({ label: `${c.title} (${c.code})`, value: c.code })))

const saving = ref(false)

async function onSubmit() {
  saving.value = true
  try {
    await $fetch('/api/panel/settings', { method: 'PUT', body: { group: 'general', settings: form } })
  } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
