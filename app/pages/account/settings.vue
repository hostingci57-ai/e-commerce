<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Breadcrumb -->
    <nav class="mb-6 text-sm text-gray-500">
      <ol class="flex items-center gap-1.5">
        <li><NuxtLink :to="localePath('/account')" class="hover:text-primary-600">{{ t('account.title', 'My Account') }}</NuxtLink></li>
        <li>/</li>
        <li class="text-gray-900 dark:text-white font-medium">{{ t('settings.title', 'Settings') }}</li>
      </ol>
    </nav>

    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
      {{ t('settings.title', 'Account Settings') }}
    </h1>

    <!-- Profile section -->
    <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 mb-6">
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        {{ t('settings.profile', 'Profile Information') }}
      </h2>

      <!-- Success message -->
      <div
        v-if="profileSuccess"
        class="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-sm text-green-700 dark:text-green-400"
      >
        {{ t('settings.profileUpdated', 'Profile updated successfully.') }}
      </div>

      <div
        v-if="profileError"
        class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400"
      >
        {{ profileError }}
      </div>

      <UForm :state="profileForm" class="space-y-4" @submit="handleProfileUpdate">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <UFormField :label="t('settings.firstName', 'First Name')" name="firstName">
            <UInput v-model="profileForm.firstName" class="w-full" />
          </UFormField>
          <UFormField :label="t('settings.lastName', 'Last Name')" name="lastName">
            <UInput v-model="profileForm.lastName" class="w-full" />
          </UFormField>
        </div>

        <UFormField :label="t('settings.email', 'Email')" name="email">
          <UInput v-model="profileForm.email" type="email" class="w-full" />
        </UFormField>

        <UFormField :label="t('settings.phone', 'Phone')" name="phone">
          <UInput v-model="profileForm.phone" :placeholder="t('settings.optional', 'Optional')" class="w-full" />
        </UFormField>

        <div>
          <label class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <input v-model="profileForm.newsletter" type="checkbox" class="rounded">
            {{ t('settings.newsletter', 'Subscribe to newsletter') }}
          </label>
        </div>

        <UButton type="submit" :loading="savingProfile">
          {{ t('settings.saveProfile', 'Save Changes') }}
        </UButton>
      </UForm>
    </div>

    <!-- Password section -->
    <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6">
      <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        {{ t('settings.changePassword', 'Change Password') }}
      </h2>

      <!-- Success message -->
      <div
        v-if="passwordSuccess"
        class="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-sm text-green-700 dark:text-green-400"
      >
        {{ t('settings.passwordUpdated', 'Password changed successfully.') }}
      </div>

      <div
        v-if="passwordError"
        class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400"
      >
        {{ passwordError }}
      </div>

      <UForm :state="passwordForm" :validate="validatePassword" class="space-y-4" @submit="handlePasswordChange">
        <UFormField :label="t('settings.currentPassword', 'Current Password')" name="currentPassword">
          <UInput v-model="passwordForm.currentPassword" type="password" class="w-full" />
        </UFormField>

        <UFormField :label="t('settings.newPassword', 'New Password')" name="newPassword">
          <UInput v-model="passwordForm.newPassword" type="password" class="w-full" />
        </UFormField>

        <UFormField :label="t('settings.confirmPassword', 'Confirm New Password')" name="confirmPassword">
          <UInput v-model="passwordForm.confirmPassword" type="password" class="w-full" />
        </UFormField>

        <UButton type="submit" :loading="savingPassword" color="neutral">
          {{ t('settings.changePassword', 'Change Password') }}
        </UButton>
      </UForm>
    </div>

    <!-- Logout -->
    <div class="mt-6 text-center">
      <UButton
        variant="ghost"
        color="error"
        icon="i-heroicons-arrow-right-on-rectangle"
        @click="handleLogout"
      >
        {{ t('settings.logout', 'Sign Out') }}
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront', middleware: ['auth'] })

const { t, localePath } = useI18n()
const authStore = useAuthStore()
const router = useRouter()

useSeoMeta({
  title: () => t('settings.title', 'Account Settings'),
})

// Profile form
const profileForm = reactive({
  firstName: authStore.customer?.firstName || '',
  lastName: authStore.customer?.lastName || '',
  email: authStore.customer?.email || '',
  phone: authStore.customer?.phone || '',
  newsletter: authStore.customer?.newsletter || false,
})

const savingProfile = ref(false)
const profileSuccess = ref(false)
const profileError = ref<string | null>(null)

async function handleProfileUpdate() {
  savingProfile.value = true
  profileSuccess.value = false
  profileError.value = null
  try {
    const res = await $fetch<{ success: boolean; message?: string }>('/api/account/profile', {
      method: 'PUT',
      body: profileForm,
    })
    if (res.success) {
      profileSuccess.value = true
      await authStore.fetchMe()
    } else {
      profileError.value = res.message || t('settings.updateError', 'Failed to update profile')
    }
  } catch (err: any) {
    profileError.value = err?.data?.message || t('settings.updateError', 'Failed to update profile')
  } finally {
    savingProfile.value = false
  }
}

// Password form
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const savingPassword = ref(false)
const passwordSuccess = ref(false)
const passwordError = ref<string | null>(null)

function validatePassword(state: typeof passwordForm) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.currentPassword) errors.push({ name: 'currentPassword', message: t('validation.required', 'Required') })
  if (!state.newPassword) errors.push({ name: 'newPassword', message: t('validation.required', 'Required') })
  if (state.newPassword.length < 6) errors.push({ name: 'newPassword', message: t('validation.minLength', 'Min 6 characters') })
  if (state.newPassword !== state.confirmPassword) errors.push({ name: 'confirmPassword', message: t('validation.passwordMismatch', 'Passwords do not match') })
  return errors
}

async function handlePasswordChange() {
  savingPassword.value = true
  passwordSuccess.value = false
  passwordError.value = null
  try {
    const res = await $fetch<{ success: boolean; message?: string }>('/api/account/profile', {
      method: 'PUT',
      body: {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      },
    })
    if (res.success) {
      passwordSuccess.value = true
      passwordForm.currentPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
    } else {
      passwordError.value = res.message || t('settings.passwordError', 'Failed to change password')
    }
  } catch (err: any) {
    passwordError.value = err?.data?.message || t('settings.passwordError', 'Failed to change password')
  } finally {
    savingPassword.value = false
  }
}

async function handleLogout() {
  await authStore.logout()
  router.push(localePath('/'))
}
</script>
