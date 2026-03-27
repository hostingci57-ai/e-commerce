<template>
  <div>
    <h1 class="text-2xl font-bold text-center text-gray-900 dark:text-white mb-2">
      {{ t('auth.register', 'Create Account') }}
    </h1>
    <p class="text-center text-gray-500 dark:text-gray-400 mb-6">
      {{ t('auth.registerSubtitle', 'Join us and start shopping today.') }}
    </p>

    <!-- Error -->
    <div
      v-if="authStore.error"
      class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400"
    >
      {{ authStore.error }}
    </div>

    <UForm :state="form" :validate="validate" class="space-y-4" @submit="handleRegister">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <UFormField :label="t('auth.firstName', 'First Name')" name="firstName">
          <UInput
            v-model="form.firstName"
            :placeholder="t('auth.firstNamePlaceholder', 'John')"
            icon="i-heroicons-user"
            size="lg"
            class="w-full"
          />
        </UFormField>

        <UFormField :label="t('auth.lastName', 'Last Name')" name="lastName">
          <UInput
            v-model="form.lastName"
            :placeholder="t('auth.lastNamePlaceholder', 'Doe')"
            icon="i-heroicons-user"
            size="lg"
            class="w-full"
          />
        </UFormField>
      </div>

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
          :placeholder="t('auth.passwordPlaceholder', 'Min 6 characters')"
          icon="i-heroicons-lock-closed"
          size="lg"
          class="w-full"
        />
      </UFormField>

      <UFormField :label="t('auth.confirmPassword', 'Confirm Password')" name="confirmPassword">
        <UInput
          v-model="form.confirmPassword"
          type="password"
          :placeholder="t('auth.confirmPasswordPlaceholder', 'Repeat password')"
          icon="i-heroicons-lock-closed"
          size="lg"
          class="w-full"
        />
      </UFormField>

      <div>
        <label class="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
          <input v-model="form.agree" type="checkbox" class="rounded mt-0.5">
          <span>
            {{ t('auth.agreePrefix', 'I agree to the') }}
            <NuxtLink :to="localePath('/page/terms')" class="text-primary-600 hover:underline" target="_blank">
              {{ t('auth.termsAndConditions', 'Terms & Conditions') }}
            </NuxtLink>
            {{ t('auth.and', 'and') }}
            <NuxtLink :to="localePath('/page/privacy')" class="text-primary-600 hover:underline" target="_blank">
              {{ t('auth.privacyPolicy', 'Privacy Policy') }}
            </NuxtLink>
          </span>
        </label>
      </div>

      <UButton
        type="submit"
        block
        size="lg"
        :loading="authStore.loading"
        :disabled="!form.agree"
      >
        {{ t('auth.createAccount', 'Create Account') }}
      </UButton>
    </UForm>

    <p class="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
      {{ t('auth.hasAccount', 'Already have an account?') }}
      <NuxtLink :to="localePath('/login')" class="text-primary-600 hover:text-primary-700 font-medium">
        {{ t('auth.signIn', 'Sign In') }}
      </NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const { t, localePath } = useI18n()
const authStore = useAuthStore()
const router = useRouter()

useSeoMeta({
  title: () => t('auth.register', 'Create Account'),
})

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  agree: false,
})

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.firstName) errors.push({ name: 'firstName', message: t('validation.required', 'This field is required') })
  if (!state.lastName) errors.push({ name: 'lastName', message: t('validation.required', 'This field is required') })
  if (!state.email) errors.push({ name: 'email', message: t('validation.required', 'This field is required') })
  if (!state.password) errors.push({ name: 'password', message: t('validation.required', 'This field is required') })
  if (state.password.length < 6) errors.push({ name: 'password', message: t('validation.minLength', 'Minimum 6 characters') })
  if (state.password !== state.confirmPassword) errors.push({ name: 'confirmPassword', message: t('validation.passwordMismatch', 'Passwords do not match') })
  return errors
}

async function handleRegister() {
  authStore.clearError()
  await authStore.register({
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
    password: form.password,
  })

  if (authStore.isAuthenticated) {
    router.push(localePath('/account'))
  }
}
</script>
