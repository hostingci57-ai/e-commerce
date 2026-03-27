<template>
  <div>
    <h1 class="text-2xl font-bold text-center text-gray-900 dark:text-white mb-2">
      {{ t('auth.login', 'Sign In') }}
    </h1>
    <p class="text-center text-gray-500 dark:text-gray-400 mb-6">
      {{ t('auth.loginSubtitle', 'Welcome back! Please sign in to your account.') }}
    </p>

    <!-- Error -->
    <div
      v-if="authStore.error"
      class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400"
    >
      {{ authStore.error }}
    </div>

    <UForm :state="form" :validate="validate" class="space-y-4" @submit="handleLogin">
      <UFormField :label="t('auth.email', 'Email')" name="email">
        <UInput
          v-model="form.email"
          type="email"
          :placeholder="t('auth.emailPlaceholder', 'your@email.com')"
          icon="i-heroicons-envelope"
          size="lg"
          class="w-full"
        />
      </UFormField>

      <UFormField :label="t('auth.password', 'Password')" name="password">
        <UInput
          v-model="form.password"
          type="password"
          :placeholder="t('auth.passwordPlaceholder', 'Enter your password')"
          icon="i-heroicons-lock-closed"
          size="lg"
          class="w-full"
        />
      </UFormField>

      <div class="flex items-center justify-between">
        <label class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <input v-model="form.remember" type="checkbox" class="rounded">
          {{ t('auth.rememberMe', 'Remember me') }}
        </label>

        <NuxtLink
          :to="localePath('/forgot-password')"
          class="text-sm text-primary-600 hover:text-primary-700"
        >
          {{ t('auth.forgotPassword', 'Forgot password?') }}
        </NuxtLink>
      </div>

      <UButton
        type="submit"
        block
        size="lg"
        :loading="authStore.loading"
      >
        {{ t('auth.signIn', 'Sign In') }}
      </UButton>
    </UForm>

    <p class="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
      {{ t('auth.noAccount', "Don't have an account?") }}
      <NuxtLink :to="localePath('/register')" class="text-primary-600 hover:text-primary-700 font-medium">
        {{ t('auth.createAccount', 'Create one') }}
      </NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const { t, localePath } = useI18n()
const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

useSeoMeta({
  title: () => t('auth.login', 'Sign In'),
})

const form = reactive({
  email: '',
  password: '',
  remember: false,
})

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.email) errors.push({ name: 'email', message: t('validation.required', 'This field is required') })
  if (!state.password) errors.push({ name: 'password', message: t('validation.required', 'This field is required') })
  return errors
}

async function handleLogin() {
  authStore.clearError()
  await authStore.login(form.email, form.password)

  if (authStore.isAuthenticated) {
    const redirect = route.query.redirect as string
    router.push(redirect || localePath('/account'))
  }
}

// Redirect if already logged in
watch(
  () => authStore.isAuthenticated,
  (val) => {
    if (val) {
      const redirect = route.query.redirect as string
      router.push(redirect || localePath('/account'))
    }
  },
  { immediate: true },
)
</script>
