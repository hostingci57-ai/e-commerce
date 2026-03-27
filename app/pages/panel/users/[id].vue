<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.users.edit', 'Edit User') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/users" />
    </div>

    <div v-if="loadingItem" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <UForm v-else :state="form" :validate="validate" @submit="onSubmit">
      <UCard>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField :label="t('panel.users.username', 'Username')" name="username" required>
            <UInput v-model="form.username" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.email', 'Email')" name="email" required>
            <UInput v-model="form.email" type="email" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.firstName', 'First Name')">
            <UInput v-model="form.firstName" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.lastName', 'Last Name')">
            <UInput v-model="form.lastName" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.password', 'Password')" :description="t('panel.users.passwordHint', 'Leave blank to keep unchanged')">
            <UInput v-model="form.password" type="password" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.confirmPassword', 'Confirm Password')">
            <UInput v-model="form.confirmPassword" type="password" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.userGroup', 'User Group')">
            <USelect v-model="form.userGroupId" :items="groupOptions" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.users.status', 'Status')">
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
const route = useRoute()
const router = useRouter()
const itemId = route.params.id as string

const form = reactive({
  username: '', email: '', firstName: '', lastName: '',
  password: '', confirmPassword: '', userGroupId: null as number | null, status: true,
})

const { data: itemData, pending: loadingItem } = await useApi<any>(`/api/panel/users/${itemId}`)

watch(itemData, (data) => {
  if (data?.data) {
    const u = data.data
    form.username = u.username || ''; form.email = u.email || ''
    form.firstName = u.firstName || ''; form.lastName = u.lastName || ''
    form.userGroupId = u.userGroupId; form.status = u.status ?? true
  }
}, { immediate: true })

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
  if (state.password && state.password.length < 6) errors.push({ name: 'password', message: t('validation.minLength', 'Min 6 characters') })
  if (state.password && state.password !== state.confirmPassword) errors.push({ name: 'confirmPassword', message: t('validation.passwordMismatch', 'Passwords do not match') })
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    const { confirmPassword, ...body } = form
    if (!body.password) delete (body as any).password
    await $fetch(`/api/panel/users/${itemId}`, { method: 'PUT', body })
    router.push('/panel/users')
  } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
