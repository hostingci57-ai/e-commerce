<template>
  <footer class="mt-auto border-t border-gray-200 dark:border-gray-800" :style="{ backgroundColor: 'var(--theme-background)' }">
    <!-- Single-line minimal footer -->
    <div class="container mx-auto px-4 py-6">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <!-- Logo / Store name -->
        <NuxtLink :to="localePath('/')" class="text-sm font-medium" :style="{ color: 'var(--theme-text)' }">
          {{ tenantName || 'OpeCart' }}
        </NuxtLink>

        <!-- Essential links -->
        <nav class="flex items-center gap-6 text-sm text-gray-500">
          <NuxtLink :to="localePath('/page/about')" class="hover:text-gray-900 dark:hover:text-white transition-colors">
            {{ t('storefront.footer.about_us', 'About') }}
          </NuxtLink>
          <NuxtLink :to="localePath('/page/privacy')" class="hover:text-gray-900 dark:hover:text-white transition-colors">
            {{ t('storefront.footer.privacy', 'Privacy') }}
          </NuxtLink>
          <NuxtLink :to="localePath('/page/terms')" class="hover:text-gray-900 dark:hover:text-white transition-colors">
            {{ t('storefront.footer.terms', 'Terms') }}
          </NuxtLink>
          <NuxtLink :to="localePath('/page/contact')" class="hover:text-gray-900 dark:hover:text-white transition-colors">
            {{ t('storefront.footer.contact', 'Contact') }}
          </NuxtLink>
        </nav>

        <!-- Copyright -->
        <p class="text-xs text-gray-400">
          &copy; {{ new Date().getFullYear() }} {{ tenantName || 'OpeCart' }}
        </p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { t, localePath } = useI18n()
const { tenantName } = useTenant()
</script>
