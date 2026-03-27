<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.tenants.create', 'Create Tenant') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/tenants" />
    </div>

    <UForm :state="form" :validate="validate" @submit="onSubmit">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Tenant Information -->
        <UCard>
          <template #header>
            <h3 class="font-semibold">{{ t('panel.tenants.info', 'Tenant Information') }}</h3>
          </template>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <UFormField :label="t('panel.tenants.name', 'Name')" name="name" required>
              <UInput v-model="form.name" class="w-full" @input="autoSlug" />
            </UFormField>
            <UFormField :label="t('panel.tenants.slug', 'Slug')" name="slug" required>
              <UInput v-model="form.slug" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.tenants.email', 'Email')" name="email" required>
              <UInput v-model="form.email" type="email" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.tenants.phone', 'Phone')" name="phone">
              <UInput v-model="form.phone" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.tenants.logo', 'Logo URL')" name="logo">
              <UInput v-model="form.logo" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.tenants.plan', 'Plan')" name="plan">
              <USelect v-model="form.plan" :items="planOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.tenants.domain', 'Primary Domain')" name="domain" class="md:col-span-2">
              <UInput v-model="form.domain" placeholder="store.example.com" class="w-full" />
              <template #hint>
                <span class="text-xs text-gray-400">{{ t('panel.tenants.domainHint', 'This will be the primary domain for the tenant storefront') }}</span>
              </template>
            </UFormField>
            <UFormField :label="t('panel.tenants.status', 'Status')" name="status">
              <UToggle v-model="form.status" />
            </UFormField>
          </div>
        </UCard>

        <!-- Admin User -->
        <UCard>
          <template #header>
            <h3 class="font-semibold">{{ t('panel.tenants.adminUser', 'Admin User') }}</h3>
          </template>
          <div class="space-y-4">
            <p class="text-sm text-gray-500">
              {{ t('panel.tenants.adminUserHint', 'Create an admin user for this tenant. This user will manage the store panel.') }}
            </p>
            <UFormField :label="t('panel.tenants.adminFirstName', 'First Name')" name="adminFirstName">
              <UInput v-model="form.adminFirstName" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.tenants.adminLastName', 'Last Name')" name="adminLastName">
              <UInput v-model="form.adminLastName" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.tenants.adminEmail', 'Admin Email')" name="adminEmail" required>
              <UInput v-model="form.adminEmail" type="email" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.tenants.adminPassword', 'Admin Password')" name="adminPassword" required>
              <UInput v-model="form.adminPassword" type="password" class="w-full" />
              <template #hint>
                <span class="text-xs text-gray-400">{{ t('panel.tenants.passwordHint', 'Minimum 8 characters') }}</span>
              </template>
            </UFormField>
          </div>
        </UCard>
      </div>

      <p v-if="submitError" class="text-red-500 text-sm mt-2">{{ submitError }}</p>

      <div class="flex justify-end gap-3 mt-6">
        <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/tenants" />
        <UButton type="submit" :label="t('panel.tenants.createTenant', 'Create Tenant')" :loading="saving" icon="i-heroicons-check" />
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['super-admin'] })
const { t } = useI18n()
const router = useRouter()

const planOptions = [
  { label: 'Basic', value: 'basic' },
  { label: 'Standard', value: 'standard' },
  { label: 'Premium', value: 'premium' },
]

const domainRegex = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/

const form = reactive({
  name: '',
  slug: '',
  email: '',
  phone: '',
  logo: '',
  plan: 'basic',
  domain: '',
  status: true,
  // Admin user
  adminEmail: '',
  adminPassword: '',
  adminFirstName: '',
  adminLastName: '',
})

const saving = ref(false)
const submitError = ref('')
const slugManuallyEdited = ref(false)

function autoSlug() {
  if (slugManuallyEdited.value) return
  form.slug = form.name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100)
}

// Detect manual slug editing
watch(() => form.slug, (val, oldVal) => {
  const auto = form.name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100)
  if (val !== auto) slugManuallyEdited.value = true
})

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.name) errors.push({ name: 'name', message: t('validation.required', 'Required') })
  if (!state.slug) errors.push({ name: 'slug', message: t('validation.required', 'Required') })
  if (!/^[a-z0-9-]+$/.test(state.slug)) errors.push({ name: 'slug', message: t('validation.slugFormat', 'Only lowercase letters, numbers and dashes') })
  if (!state.email) errors.push({ name: 'email', message: t('validation.required', 'Required') })
  if (!state.domain) errors.push({ name: 'domain', message: t('validation.required', 'Required') })
  if (state.domain && !domainRegex.test(state.domain)) {
    errors.push({ name: 'domain', message: t('panel.tenants.invalidDomain', 'Invalid domain format') })
  }
  if (!state.adminEmail) errors.push({ name: 'adminEmail', message: t('validation.required', 'Required') })
  if (!state.adminPassword) errors.push({ name: 'adminPassword', message: t('validation.required', 'Required') })
  if (state.adminPassword && state.adminPassword.length < 8) {
    errors.push({ name: 'adminPassword', message: t('validation.minLength', 'Minimum 8 characters') })
  }
  return errors
}

async function onSubmit() {
  saving.value = true
  submitError.value = ''
  try {
    await $fetch('/api/tenant', { method: 'POST', body: form })
    router.push('/panel/tenants')
  } catch (err: any) {
    submitError.value = err?.data?.message || err?.statusMessage || 'Failed to create tenant'
    console.error(err)
  } finally {
    saving.value = false
  }
}
</script>
