<template>
  <div>
    <h2 class="text-xl font-bold text-center mb-6">{{ t('panel.login.title', 'Admin Login') }}</h2>

    <UForm :state="form" :validate="validate" @submit="onSubmit" class="space-y-4">
      <UFormField :label="t('panel.login.email', 'Email')" name="email">
        <UInput
          v-model="form.email"
          type="email"
          :placeholder="t('panel.login.emailPlaceholder', 'Enter your email')"
          icon="i-heroicons-envelope"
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
  email: '',
  password: '',
})

const showPassword = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.email) errors.push({ name: 'email', message: t('validation.required', 'This field is required') })
  if (!state.password) errors.push({ name: 'password', message: t('validation.required', 'This field is required') })
  return errors
}

async function onSubmit() {
  authStore.clearError()
  await authStore.adminLogin(form.email, form.password)
  if (authStore.isAdmin) {
    const redirect = route.query.redirect as string
    await navigateTo(redirect || '/panel')
  }
}

onMounted(() => {
  authStore.clearError()
  if (authStore.isAdmin) {
    navigateTo('/panel')
  }
})
</script>
