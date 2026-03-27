<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.tenants.edit', 'Edit Tenant') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/tenants" />
    </div>

    <div v-if="loadingItem" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <UForm v-else :state="form" :validate="validate" @submit="onSubmit">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <UCard class="lg:col-span-2">
          <template #header><h3 class="font-semibold">{{ t('panel.tenants.info', 'Tenant Information') }}</h3></template>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <UFormField :label="t('panel.tenants.name', 'Name')" name="name" required>
              <UInput v-model="form.name" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.tenants.slug', 'Slug')" name="slug" required>
              <UInput v-model="form.slug" class="w-full" />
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

        <!-- Domains -->
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="font-semibold">{{ t('panel.tenants.domains', 'Domains') }}</h3>
              <UButton icon="i-heroicons-plus" variant="ghost" size="xs" @click="addDomain" />
            </div>
          </template>
          <div class="space-y-3">
            <div v-for="(domain, idx) in form.domains" :key="idx" class="flex items-center gap-2">
              <UInput v-model="domain.domain" placeholder="store.example.com" class="flex-1" size="sm" />
              <UButton
                :icon="domain.isPrimary ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
                variant="ghost"
                :color="domain.isPrimary ? 'warning' : 'neutral'"
                size="xs"
                @click="setPrimaryDomain(idx)"
              />
              <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="xs" @click="form.domains.splice(idx, 1)" />
            </div>
            <p v-if="!form.domains.length" class="text-gray-400 text-sm text-center">{{ t('panel.tenants.noDomains', 'No domains') }}</p>
          </div>
        </UCard>
      </div>

      <div class="flex justify-end gap-3 mt-6">
        <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/tenants" />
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
const itemId = route.params.id as string

const planOptions = [
  { label: 'Free', value: 'free' }, { label: 'Basic', value: 'basic' },
  { label: 'Pro', value: 'pro' }, { label: 'Enterprise', value: 'enterprise' },
]

const form = reactive({
  name: '', slug: '', email: '', phone: '', logo: '', favicon: '', plan: 'free', status: true,
  domains: [] as Array<{ domain: string; isPrimary: boolean; sslEnabled: boolean }>,
})

const { data: itemData, pending: loadingItem } = await useApi<any>(`/api/panel/tenants/${itemId}`)

watch(itemData, (data) => {
  if (data?.data) {
    const t = data.data.tenant || data.data
    Object.assign(form, {
      name: t.name || '', slug: t.slug || '', email: t.email || '', phone: t.phone || '',
      logo: t.logo || '', favicon: t.favicon || '', plan: t.plan || 'free', status: t.status ?? true,
    })
    form.domains = (data.data.domains || []).map((d: any) => ({
      domain: d.domain || '', isPrimary: d.isPrimary ?? false, sslEnabled: d.sslEnabled ?? true,
    }))
  }
}, { immediate: true })

function addDomain() { form.domains.push({ domain: '', isPrimary: false, sslEnabled: true }) }

function setPrimaryDomain(idx: number) {
  form.domains.forEach((d, i) => { d.isPrimary = i === idx })
}

const saving = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.name) errors.push({ name: 'name', message: t('validation.required', 'Required') })
  if (!state.slug) errors.push({ name: 'slug', message: t('validation.required', 'Required') })
  if (!state.email) errors.push({ name: 'email', message: t('validation.required', 'Required') })
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    await $fetch(`/api/panel/tenants/${itemId}`, { method: 'PUT', body: form })
    router.push('/panel/tenants')
  } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
