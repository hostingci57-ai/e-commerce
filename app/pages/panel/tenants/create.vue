<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.tenants.create', 'Create Tenant') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/tenants" />
    </div>

    <UForm :state="form" :validate="validate" @submit="onSubmit">
      <UCard>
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
          <UFormField :label="t('panel.tenants.phone', 'Phone')" name="phone">
            <UInput v-model="form.phone" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.tenants.logo', 'Logo URL')" name="logo">
            <UInput v-model="form.logo" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.tenants.plan', 'Plan')" name="plan">
            <USelect v-model="form.plan" :items="planOptions" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.tenants.domain', 'Primary Domain')" name="domain">
            <UInput v-model="form.domain" placeholder="store.example.com" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.tenants.status', 'Status')" name="status">
            <UToggle v-model="form.status" />
          </UFormField>
        </div>
      </UCard>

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
const router = useRouter()

const planOptions = [
  { label: 'Free', value: 'free' },
  { label: 'Basic', value: 'basic' },
  { label: 'Pro', value: 'pro' },
  { label: 'Enterprise', value: 'enterprise' },
]

const form = reactive({
  name: '', slug: '', email: '', phone: '', logo: '', plan: 'free', domain: '', status: true,
})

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
    await $fetch('/api/panel/tenants', { method: 'POST', body: form })
    router.push('/panel/tenants')
  } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
