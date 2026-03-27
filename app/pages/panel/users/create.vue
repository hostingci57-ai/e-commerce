<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.users.create', 'Create User') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/users" />
    </div>

    <UForm :state="form" :validate="validate" @submit="onSubmit">
      <UCard>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField :label="t('panel.users.username', 'Username')" name="username" required>
            <UInput v-model="form.username" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.email', 'Email')" name="email" required>
            <UInput v-model="form.email" type="email" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.firstName', 'First Name')" name="firstName">
            <UInput v-model="form.firstName" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.lastName', 'Last Name')" name="lastName">
            <UInput v-model="form.lastName" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.password', 'Password')" name="password" required>
            <UInput v-model="form.password" type="password" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.confirmPassword', 'Confirm Password')" name="confirmPassword" required>
            <UInput v-model="form.confirmPassword" type="password" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.userGroup', 'User Group')" name="userGroupId">
            <USelect v-model="form.userGroupId" :items="groupOptions" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.status', 'Status')" name="status">
            <UToggle v-model="form.status" />
          </UFormField>
        </div>
      </UCard>

      <div class="flex justify-end gap-3 mt-6">
        <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/users" />
        <UButton type="submit" :label="t('panel.save', 'Save')" :loading="saving" icon="i-heroicons-check" />
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })
const { t } = useI18n()
const router = useRouter()

const form = reactive({
  username: '', email: '', firstName: '', lastName: '',
  password: '', confirmPassword: '', userGroupId: null as number | null, status: true,
})

const { data: groupData } = await useApi<any>('/api/panel/users/groups/list')
const groupOptions = computed(() => {
  const items = groupData.value?.data || []
  return [{ label: t('panel.none', '-- None --'), value: null }, ...items.map((g: any) => ({ label: g.name, value: g.id }))]
})

const saving = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.username) errors.push({ name: 'username', message: t('validation.required', 'Required') })
  if (!state.email) errors.push({ name: 'email', message: t('validation.required', 'Required') })
  if (!state.password) errors.push({ name: 'password', message: t('validation.required', 'Required') })
  if (state.password.length < 6) errors.push({ name: 'password', message: t('validation.minLength', 'Min 6 characters') })
  if (state.password !== state.confirmPassword) errors.push({ name: 'confirmPassword', message: t('validation.passwordMismatch', 'Passwords do not match') })
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    const { confirmPassword, ...body } = form
    await $fetch('/api/panel/users', { method: 'POST', body })
    router.push('/panel/users')
  } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
