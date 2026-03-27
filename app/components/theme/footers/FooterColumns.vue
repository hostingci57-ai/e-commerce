<template>
  <footer class="bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 mt-auto">
    <!-- Multi-column footer -->
    <div class="container mx-auto px-4 py-12">
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
        <!-- Brand -->
        <div class="col-span-2 sm:col-span-3 lg:col-span-1">
          <NuxtLink :to="localePath('/')" class="inline-block mb-3">
            <img v-if="logo" :src="logo" :alt="tenantName" class="h-8">
            <span v-else class="text-lg font-bold" :style="{ color: 'var(--theme-primary)' }">{{ tenantName || 'OpeCart' }}</span>
          </NuxtLink>
          <p class="text-xs text-gray-500 leading-relaxed">
            {{ t('storefront.footer.about_text', 'Your trusted online shopping destination.') }}
          </p>
        </div>

        <!-- Information -->
        <div>
          <h4 class="font-semibold text-gray-800 dark:text-white mb-3 text-sm">{{ t('storefront.footer.information', 'Information') }}</h4>
          <ul class="space-y-2 text-sm">
            <li><NuxtLink :to="localePath('/page/about')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.about_us', 'About Us') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/delivery')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.delivery', 'Delivery') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/privacy')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.privacy', 'Privacy') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/terms')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.terms', 'Terms') }}</NuxtLink></li>
          </ul>
        </div>

        <!-- Account -->
        <div>
          <h4 class="font-semibold text-gray-800 dark:text-white mb-3 text-sm">{{ t('storefront.footer.customer', 'Account') }}</h4>
          <ul class="space-y-2 text-sm">
            <li><NuxtLink :to="localePath('/account')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.my_account', 'My Account') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/account/orders')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.order_history', 'Orders') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/account/wishlist')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.wishlist', 'Wishlist') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/cart')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.cart', 'Cart') }}</NuxtLink></li>
          </ul>
        </div>

        <!-- Support -->
        <div>
          <h4 class="font-semibold text-gray-800 dark:text-white mb-3 text-sm">{{ t('storefront.footer.support', 'Support') }}</h4>
          <ul class="space-y-2 text-sm">
            <li><NuxtLink :to="localePath('/page/contact')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.contact', 'Contact Us') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/faq')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.faq', 'FAQ') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/returns')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.returns', 'Returns') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/shipping')" class="hover:text-gray-900 dark:hover:text-white transition-colors">{{ t('storefront.footer.shipping', 'Shipping') }}</NuxtLink></li>
          </ul>
        </div>

        <!-- Contact -->
        <div>
          <h4 class="font-semibold text-gray-800 dark:text-white mb-3 text-sm">{{ t('storefront.footer.contact_us', 'Contact') }}</h4>
          <ul class="space-y-2 text-sm">
            <li class="flex items-center gap-2">
              <UIcon name="i-heroicons-envelope" class="shrink-0 w-4 h-4" />
              <span>{{ getSetting('store_email', 'info@store.com') }}</span>
            </li>
            <li class="flex items-center gap-2">
              <UIcon name="i-heroicons-phone" class="shrink-0 w-4 h-4" />
              <span>{{ getSetting('store_phone', '') }}</span>
            </li>
          </ul>
          <div class="flex gap-2 mt-3">
            <UButton icon="i-simple-icons-facebook" variant="ghost" color="neutral" size="xs" />
            <UButton icon="i-simple-icons-x" variant="ghost" color="neutral" size="xs" />
            <UButton icon="i-simple-icons-instagram" variant="ghost" color="neutral" size="xs" />
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom bar -->
    <div class="border-t border-gray-200 dark:border-gray-800 py-4">
      <div class="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
        <p>&copy; {{ new Date().getFullYear() }} {{ tenantName || 'OpeCart' }}. {{ t('storefront.footer.rights', 'All rights reserved.') }}</p>
        <p>{{ t('storefront.footer.powered_by', 'Powered by OpeCart') }}</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { t, localePath } = useI18n()
const { tenantName, logo, getSetting } = useTenant()
</script>
