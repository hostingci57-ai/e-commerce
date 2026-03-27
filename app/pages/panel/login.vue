<template>
  <div>
    <h2 class="text-xl font-bold text-center mb-6">{{ t('panel.login.title', 'Admin Login') }}</h2>

    <UForm :state="form" :validate="validate" @submit="onSubmit" class="space-y-4">
      <UFormField :label="t('panel.login.username', 'Username')" name="username">
        <UInput
          v-model="form.username"
          :placeholder="t('panel.login.usernamePlaceholder', 'Enter your username')"
          icon="i-heroicons-user"
          size="lg"
          class="w-full"
        />
      </UFormField>

      <UFormField :label="t('panel.login.password', 'Password')" name="password">
        <UInput
          v-model="form.password"
          :type="showPassword ? 'text' : 'password'"
          :placeholder="t('panel.login.passwordPlaceholder', 'Enter your password')"
          icon="i-heroicons-lock-closed"
          size="lg"
          class="w-full"
        >
          <template #trailing>
            <UButton
              :icon="showPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
              variant="link"
              color="neutral"
              size="sm"
              @click="showPassword = !showPassword"
            />
          </template>
        </UInput>
      </UFormField>

      <UButton
        type="submit"
        :label="t('panel.login.submit', 'Sign In')"
        :loading="authStore.loading"
        block
        size="lg"
      />

      <p v-if="authStore.error" class="text-sm text-red-500 text-center">
        {{ authStore.error }}
      </p>
    </UForm>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const authStore = useAuthStore()
const route = useRoute()

const form = reactive({
  username: '',
  password: '',
})

const showPassword = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.username) errors.push({ name: 'username', message: t('validation.required', 'This field is required') })
  if (!state.password) errors.push({ name: 'password', message: t('validation.required', 'This field is required') })
  return errors
}

async function onSubmit() {
  authStore.clearError()
  await authStore.adminLogin(form.username, form.password)
  if (authStore.isAdmin) {
    const redirect = route.query.redirect as string
    navigateTo(redirect || '/panel')
  }
}

onMounted(() => {
  authStore.clearError()
  // If already authenticated as admin, redirect
  if (authStore.isAdmin) {
    navigateTo('/panel')
  }
})
</script>
