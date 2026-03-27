<template>
  <div>
    <h1 class="text-2xl font-bold text-center text-gray-900 dark:text-white mb-2">
      {{ t('auth.forgotPassword', 'Forgot Password') }}
    </h1>
    <p class="text-center text-gray-500 dark:text-gray-400 mb-6">
      {{ t('auth.forgotPasswordSubtitle', 'Enter your email and we will send you a reset link.') }}
    </p>

    <!-- Success message -->
    <div
      v-if="sent"
      class="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-sm text-green-700 dark:text-green-400 text-center"
    >
      <UIcon name="i-heroicons-check-circle" class="w-5 h-5 inline mr-1" />
      {{ t('auth.resetEmailSent', 'Password reset link has been sent to your email.') }}
    </div>

    <!-- Error message -->
    <div
      v-if="error"
      class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400"
    >
      {{ error }}
    </div>

    <UForm v-if="!sent" :state="form" :validate="validate" class="space-y-4" @submit="handleSubmit">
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

      <UButton
        type="submit"
        block
        size="lg"
        :loading="loading"
      >
        {{ t('auth.sendResetLink', 'Send Reset Link') }}
      </UButton>
    </UForm>

    <p class="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
      {{ t('auth.rememberedPassword', 'Remembered your password?') }}
      <NuxtLink :to="localePath('/login')" class="text-primary-600 hover:text-primary-700 font-medium">
        {{ t('auth.backToLogin', 'Back to Sign In') }}
      </NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const { t, localePath } = useI18n()

useSeoMeta({
  title: () => t('auth.forgotPassword', 'Forgot Password'),
})

const form = reactive({ email: '' })
const loading = ref(false)
const sent = ref(false)
const error = ref<string | null>(null)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.email) errors.push({ name: 'email', message: t('validation.required', 'This field is required') })
  return errors
}

async function handleSubmit() {
  loading.value = true
  error.value = null
  try {
    const res = await $fetch<{ success: boolean; message?: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: form.email },
    })
    if (res.success) {
      sent.value = true
    } else {
      error.value = res.message || t('auth.resetError', 'Failed to send reset email')
    }
  } catch (err: any) {
    error.value = err?.data?.message || t('auth.resetError', 'Failed to send reset email')
  } finally {
    loading.value = false
  }
}
</script>
