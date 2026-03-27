<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.tenants.edit', 'Edit Tenant') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/tenants" />
    </div>

    <div v-if="loadingItem" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <template v-else>
      <UTabs :items="tabs" v-model="activeTab">
        <!-- General Tab -->
        <template #general>
          <UForm :state="form" :validate="validateGeneral" @submit="onSaveGeneral" class="mt-4">
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <UCard class="lg:col-span-2">
                <template #header><h3 class="font-semibold">{{ t('panel.tenants.info', 'Tenant Information') }}</h3></template>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <UFormField :label="t('panel.tenants.name', 'Name')" name="name" required>
                    <UInput v-model="form.name" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.tenants.slug', 'Slug')" name="slug">
                    <UInput v-model="form.slug" class="w-full" disabled />
                  </UFormField>
                  <UFormField :label="t('panel.tenants.email', 'Email')" name="email" required>
                    <UInput v-model="form.email" type="email" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.tenants.phone', 'Phone')">
                    <UInput v-model="form.phone" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.tenants.logo', 'Logo URL')">
                    <UInput v-model="form.logo" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.tenants.favicon', 'Favicon URL')">
                    <UInput v-model="form.favicon" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.tenants.plan', 'Plan')">
                    <USelect v-model="form.plan" :items="planOptions" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.tenants.status', 'Status')">
                    <UToggle v-model="form.status" />
                  </UFormField>
                </div>
              </UCard>

              <!-- Domains sidebar -->
              <UCard>
                <template #header>
                  <div class="flex items-center justify-between">
                    <h3 class="font-semibold">{{ t('panel.tenants.domains', 'Domains') }}</h3>
                    <UButton icon="i-heroicons-plus" variant="ghost" size="xs" @click="addDomainRow" />
                  </div>
                </template>
                <div class="space-y-3">
                  <div v-for="(domain, idx) in formDomains" :key="idx" class="flex items-center gap-2">
                    <UInput v-model="domain.domain" placeholder="store.example.com" class="flex-1" size="sm" />
                    <UButton
                      :icon="domain.isPrimary ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
                      variant="ghost"
                      :color="domain.isPrimary ? 'warning' : 'neutral'"
                      size="xs"
                      @click="setPrimaryDomain(idx)"
                    />
                    <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="xs" @click="formDomains.splice(idx, 1)" />
                  </div>
                  <p v-if="!formDomains.length" class="text-gray-400 text-sm text-center">{{ t('panel.tenants.noDomains', 'No domains') }}</p>
                </div>
              </UCard>
            </div>

            <div class="flex justify-end gap-3 mt-6">
              <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/tenants" />
              <UButton type="submit" :label="t('panel.save', 'Save')" :loading="saving" icon="i-heroicons-check" />
            </div>
          </UForm>
        </template>

        <!-- Languages Tab -->
        <template #languages>
          <div class="mt-4 space-y-4">
            <UCard>
              <template #header>
                <div class="flex items-center justify-between">
                  <h3 class="font-semibold">{{ t('panel.tenants.activeLanguages', 'Active Languages') }}</h3>
                  <UButton :label="t('panel.tenants.addLanguage', 'Add Language')" icon="i-heroicons-plus" size="sm" @click="showAddLanguage = true" />
                </div>
              </template>

              <UTable :data="tenantLangs" :columns="langColumns" :loading="loadingLangs">
                <template #isDefault-cell="{ row }">
                  <UBadge v-if="row.original.isDefault" color="primary" variant="subtle" label="Default" />
                </template>
                <template #status-cell="{ row }">
                  <UBadge :color="row.original.status ? 'success' : 'error'" variant="subtle" :label="row.original.status ? 'Active' : 'Inactive'" />
                </template>
                <template #actions-cell="{ row }">
                  <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="xs" @click="removeLanguage(row.original.languageId)" />
                </template>
              </UTable>

              <p v-if="!loadingLangs && tenantLangs.length === 0" class="text-gray-400 text-sm text-center py-4">
                {{ t('panel.tenants.noLanguages', 'No languages assigned') }}
              </p>
            </UCard>

            <!-- Add Language Modal -->
            <UModal v-model:open="showAddLanguage">
              <template #content>
                <div class="p-6 space-y-4">
                  <h3 class="text-lg font-semibold">{{ t('panel.tenants.addLanguage', 'Add Language') }}</h3>
                  <UFormField :label="t('panel.tenants.selectLanguage', 'Select Language')">
                    <USelect v-model="newLanguageId" :items="availableLanguages" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.tenants.setDefault', 'Set as Default')">
                    <UToggle v-model="newLanguageDefault" />
                  </UFormField>
                  <div class="flex justify-end gap-3">
                    <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" @click="showAddLanguage = false" />
                    <UButton :label="t('panel.add', 'Add')" :loading="addingLang" @click="addLanguage" />
                  </div>
                </div>
              </template>
            </UModal>
          </div>
        </template>

        <!-- Currencies Tab -->
        <template #currencies>
          <div class="mt-4 space-y-4">
            <UCard>
              <template #header>
                <div class="flex items-center justify-between">
                  <h3 class="font-semibold">{{ t('panel.tenants.activeCurrencies', 'Active Currencies') }}</h3>
                  <UButton :label="t('panel.tenants.addCurrency', 'Add Currency')" icon="i-heroicons-plus" size="sm" @click="showAddCurrency = true" />
                </div>
              </template>

              <UTable :data="tenantCurrs" :columns="currColumns" :loading="loadingCurrs">
                <template #isDefault-cell="{ row }">
                  <UBadge v-if="row.original.isDefault" color="primary" variant="subtle" label="Default" />
                </template>
                <template #symbol-cell="{ row }">
                  {{ row.original.symbolLeft || '' }}{{ row.original.symbolRight || '' }}
                </template>
                <template #actions-cell="{ row }">
                  <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="xs" @click="removeCurrency(row.original.currencyId)" />
                </template>
              </UTable>

              <p v-if="!loadingCurrs && tenantCurrs.length === 0" class="text-gray-400 text-sm text-center py-4">
                {{ t('panel.tenants.noCurrencies', 'No currencies assigned') }}
              </p>
            </UCard>

            <!-- Add Currency Modal -->
            <UModal v-model:open="showAddCurrency">
              <template #content>
                <div class="p-6 space-y-4">
                  <h3 class="text-lg font-semibold">{{ t('panel.tenants.addCurrency', 'Add Currency') }}</h3>
                  <UFormField :label="t('panel.tenants.selectCurrency', 'Select Currency')">
                    <USelect v-model="newCurrencyId" :items="availableCurrencies" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.tenants.setDefault', 'Set as Default')">
                    <UToggle v-model="newCurrencyDefault" />
                  </UFormField>
                  <div class="flex justify-end gap-3">
                    <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" @click="showAddCurrency = false" />
                    <UButton :label="t('panel.add', 'Add')" :loading="addingCurr" @click="addCurrency" />
                  </div>
                </div>
              </template>
            </UModal>
          </div>
        </template>

        <!-- Settings Tab -->
        <template #settings>
          <div class="mt-4">
            <UCard>
              <template #header>
                <div class="flex items-center justify-between">
                  <h3 class="font-semibold">{{ t('panel.tenants.settings', 'Settings') }}</h3>
                  <UButton :label="t('panel.save', 'Save Settings')" :loading="savingSettings" icon="i-heroicons-check" size="sm" @click="saveSettings" />
                </div>
              </template>

              <div v-if="loadingSettings" class="flex justify-center py-8">
                <UIcon name="i-heroicons-arrow-path" class="w-6 h-6 animate-spin text-gray-400" />
              </div>

              <div v-else class="space-y-3">
                <!-- Header row -->
                <div class="grid grid-cols-12 gap-3 items-center text-xs font-semibold text-gray-500 uppercase">
                  <div class="col-span-3">{{ t('panel.key', 'Key') }}</div>
                  <div class="col-span-5">{{ t('panel.value', 'Value') }}</div>
                  <div class="col-span-3">{{ t('panel.group', 'Group') }}</div>
                  <div class="col-span-1"></div>
                </div>

                <div v-for="(setting, idx) in editableSettings" :key="idx" class="grid grid-cols-12 gap-3 items-center">
                  <div class="col-span-3">
                    <UInput v-model="setting.key" size="sm" class="w-full" :disabled="!setting.isNew" />
                  </div>
                  <div class="col-span-5">
                    <UInput v-model="setting.value" size="sm" class="w-full" />
                  </div>
                  <div class="col-span-3">
                    <UInput v-model="setting.group" size="sm" class="w-full" placeholder="general" />
                  </div>
                  <div class="col-span-1">
                    <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="xs" @click="editableSettings.splice(idx, 1)" />
                  </div>
                </div>

                <p v-if="editableSettings.length === 0" class="text-gray-400 text-sm text-center py-4">
                  {{ t('panel.tenants.noSettings', 'No settings configured') }}
                </p>

                <UButton :label="t('panel.tenants.addSetting', 'Add Setting')" icon="i-heroicons-plus" variant="outline" size="sm" @click="addSettingRow" />
              </div>
            </UCard>
          </div>
        </template>
      </UTabs>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['super-admin'] })
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const itemId = route.params.id as string

const planOptions = [
  { label: 'Basic', value: 'basic' },
  { label: 'Standard', value: 'standard' },
  { label: 'Premium', value: 'premium' },
]

const activeTab = ref(0)
const tabs = [
  { label: t('panel.tenants.tabGeneral', 'General'), slot: 'general' },
  { label: t('panel.tenants.tabLanguages', 'Languages'), slot: 'languages' },
  { label: t('panel.tenants.tabCurrencies', 'Currencies'), slot: 'currencies' },
  { label: t('panel.tenants.tabSettings', 'Settings'), slot: 'settings' },
]

// ── General Tab ──
const form = reactive({
  name: '', slug: '', email: '', phone: '', logo: '', favicon: '', plan: 'basic', status: true,
})
const formDomains = ref<Array<{ domain: string; isPrimary: boolean; sslEnabled: boolean }>>([])

const { data: itemData, pending: loadingItem } = await useApi<any>(`/api/tenant/${itemId}`)

watch(itemData, (data) => {
  if (data?.data) {
    const tenant = data.data
    Object.assign(form, {
      name: tenant.name || '', slug: tenant.slug || '', email: tenant.email || '', phone: tenant.phone || '',
      logo: tenant.logo || '', favicon: tenant.favicon || '', plan: tenant.plan || 'basic', status: tenant.status ?? true,
    })
    formDomains.value = (tenant.domains || []).map((d: any) => ({
      domain: d.domain || '', isPrimary: d.isPrimary ?? false, sslEnabled: d.sslEnabled ?? true,
    }))
    // Load languages/currencies/settings from detail response
    if (tenant.languages) tenantLangs.value = tenant.languages
    if (tenant.currencies) tenantCurrs.value = tenant.currencies
    if (tenant.settings && Array.isArray(tenant.settings)) {
      editableSettings.value = tenant.settings.map((s: any) => ({
        key: s.key, value: s.value ?? '', group: s.group ?? 'general', isNew: false,
      }))
    }
  }
}, { immediate: true })

function addDomainRow() { formDomains.value.push({ domain: '', isPrimary: false, sslEnabled: true }) }

function setPrimaryDomain(idx: number) {
  formDomains.value.forEach((d, i) => { d.isPrimary = i === idx })
}

const saving = ref(false)

function validateGeneral(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.name) errors.push({ name: 'name', message: t('validation.required', 'Required') })
  if (!state.email) errors.push({ name: 'email', message: t('validation.required', 'Required') })
  return errors
}

async function onSaveGeneral() {
  saving.value = true
  try {
    await $fetch(`/api/tenant/${itemId}`, {
      method: 'PUT',
      body: {
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        logo: form.logo || null,
        favicon: form.favicon || null,
        status: form.status,
        plan: form.plan,
      },
    })
    router.push('/panel/tenants')
  } catch (err) { console.error(err) } finally { saving.value = false }
}

// ── Languages Tab ──
const tenantLangs = ref<any[]>([])
const loadingLangs = ref(false)
const showAddLanguage = ref(false)
const newLanguageId = ref('')
const newLanguageDefault = ref(false)
const addingLang = ref(false)

const langColumns = [
  { accessorKey: 'name', header: t('panel.name', 'Name') },
  { accessorKey: 'code', header: t('panel.code', 'Code') },
  { accessorKey: 'nativeName', header: t('panel.nativeName', 'Native Name') },
  { accessorKey: 'isDefault', header: t('panel.default', 'Default') },
  { accessorKey: 'status', header: t('panel.status', 'Status') },
  { accessorKey: 'actions', header: '' },
]

// Fetch all available languages
const { data: allLangsData } = await useApi<any>('/api/languages')
const availableLanguages = computed(() => {
  const raw = allLangsData.value?.data
  const all = Array.isArray(raw) ? raw : (raw?.items ?? [])
  const assigned = tenantLangs.value.map((l: any) => l.languageId)
  return all.filter((l: any) => !assigned.includes(l.id)).map((l: any) => ({
    label: `${l.name} (${l.code})`,
    value: String(l.id),
  }))
})

async function addLanguage() {
  if (!newLanguageId.value) return
  addingLang.value = true
  try {
    await $fetch(`/api/tenant/${itemId}/languages`, {
      method: 'POST',
      body: { languageId: Number(newLanguageId.value), isDefault: newLanguageDefault.value },
    })
    await refreshLanguages()
    showAddLanguage.value = false
    newLanguageId.value = ''
    newLanguageDefault.value = false
  } catch (err) { console.error(err) } finally { addingLang.value = false }
}

async function removeLanguage(langId: number) {
  try {
    await $fetch(`/api/tenant/${itemId}/languages/${langId}`, { method: 'DELETE' })
    await refreshLanguages()
  } catch (err) { console.error(err) }
}

async function refreshLanguages() {
  loadingLangs.value = true
  try {
    const res = await $fetch<any>(`/api/tenant/${itemId}/languages`)
    if (res.data) tenantLangs.value = res.data
  } catch (err) { console.error(err) } finally { loadingLangs.value = false }
}

// ── Currencies Tab ──
const tenantCurrs = ref<any[]>([])
const loadingCurrs = ref(false)
const showAddCurrency = ref(false)
const newCurrencyId = ref('')
const newCurrencyDefault = ref(false)
const addingCurr = ref(false)

const currColumns = [
  { accessorKey: 'title', header: t('panel.title', 'Title') },
  { accessorKey: 'code', header: t('panel.code', 'Code') },
  { accessorKey: 'symbol', header: t('panel.symbol', 'Symbol') },
  { accessorKey: 'isDefault', header: t('panel.default', 'Default') },
  { accessorKey: 'actions', header: '' },
]

// Fetch all available currencies
const { data: allCurrsData } = await useApi<any>('/api/currencies')
const availableCurrencies = computed(() => {
  const raw = allCurrsData.value?.data
  const all = Array.isArray(raw) ? raw : (raw?.items ?? [])
  const assigned = tenantCurrs.value.map((c: any) => c.currencyId)
  return all.filter((c: any) => !assigned.includes(c.id)).map((c: any) => ({
    label: `${c.title} (${c.code})`,
    value: String(c.id),
  }))
})

async function addCurrency() {
  if (!newCurrencyId.value) return
  addingCurr.value = true
  try {
    await $fetch(`/api/tenant/${itemId}/currencies`, {
      method: 'POST',
      body: { currencyId: Number(newCurrencyId.value), isDefault: newCurrencyDefault.value },
    })
    await refreshCurrencies()
    showAddCurrency.value = false
    newCurrencyId.value = ''
    newCurrencyDefault.value = false
  } catch (err) { console.error(err) } finally { addingCurr.value = false }
}

async function removeCurrency(currId: number) {
  try {
    await $fetch(`/api/tenant/${itemId}/currencies/${currId}`, { method: 'DELETE' })
    await refreshCurrencies()
  } catch (err) { console.error(err) }
}

async function refreshCurrencies() {
  loadingCurrs.value = true
  try {
    const res = await $fetch<any>(`/api/tenant/${itemId}/currencies`)
    if (res.data) tenantCurrs.value = res.data
  } catch (err) { console.error(err) } finally { loadingCurrs.value = false }
}

// ── Settings Tab ──
interface EditableSetting {
  key: string
  value: string
  group: string
  isNew: boolean
}

const editableSettings = ref<EditableSetting[]>([])
const loadingSettings = ref(false)
const savingSettings = ref(false)

function addSettingRow() {
  editableSettings.value.push({ key: '', value: '', group: 'general', isNew: true })
}

async function saveSettings() {
  savingSettings.value = true
  try {
    const settings = editableSettings.value
      .filter(s => s.key.trim())
      .map(s => ({ key: s.key.trim(), value: s.value, group: s.group || 'general' }))

    if (settings.length === 0) {
      savingSettings.value = false
      return
    }

    await $fetch(`/api/tenant/${itemId}/settings`, {
      method: 'PUT',
      body: { settings },
    })
    // Mark all as not new after save
    editableSettings.value.forEach(s => { s.isNew = false })
  } catch (err) { console.error(err) } finally { savingSettings.value = false }
}
</script>
