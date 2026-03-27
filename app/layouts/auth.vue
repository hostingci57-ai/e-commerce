<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <NuxtLink :to="localePath('/')">
          <img
            v-if="logo"
            :src="logo"
            :alt="tenantName"
            class="h-12 mx-auto"
          >
          <span v-else class="text-2xl font-bold text-primary">
            {{ tenantName || 'OpeCart' }}
          </span>
        </NuxtLink>
      </div>

      <!-- Auth Card -->
      <UCard>
        <slot />
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
const { tenantName, logo } = useTenant()
const { localePath } = useI18n()
</script>
