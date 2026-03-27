<template>
  <footer class="bg-gray-900 text-gray-300 mt-auto">
    <!-- Main footer — 4 columns -->
    <div class="container mx-auto px-4 py-12">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <!-- About -->
        <div>
          <h3 class="font-semibold text-white mb-4">{{ tenantName || 'OpeCart' }}</h3>
          <p class="text-sm text-gray-400 leading-relaxed">
            {{ t('storefront.footer.about_text', 'Your trusted online shopping destination.') }}
          </p>
          <div class="flex gap-3 mt-4">
            <UButton icon="i-simple-icons-facebook" variant="ghost" color="neutral" size="sm" />
            <UButton icon="i-simple-icons-x" variant="ghost" color="neutral" size="sm" />
            <UButton icon="i-simple-icons-instagram" variant="ghost" color="neutral" size="sm" />
          </div>
        </div>

        <!-- Info links -->
        <div>
          <h3 class="font-semibold text-white mb-4">{{ t('storefront.footer.information', 'Information') }}</h3>
          <ul class="space-y-2 text-sm">
            <li><NuxtLink :to="localePath('/page/about')" class="hover:text-white transition-colors">{{ t('storefront.footer.about_us', 'About Us') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/delivery')" class="hover:text-white transition-colors">{{ t('storefront.footer.delivery', 'Delivery Information') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/privacy')" class="hover:text-white transition-colors">{{ t('storefront.footer.privacy', 'Privacy Policy') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/terms')" class="hover:text-white transition-colors">{{ t('storefront.footer.terms', 'Terms & Conditions') }}</NuxtLink></li>
          </ul>
        </div>

        <!-- Customer links -->
        <div>
          <h3 class="font-semibold text-white mb-4">{{ t('storefront.footer.customer', 'Customer Service') }}</h3>
          <ul class="space-y-2 text-sm">
            <li><NuxtLink :to="localePath('/account')" class="hover:text-white transition-colors">{{ t('storefront.footer.my_account', 'My Account') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/account/orders')" class="hover:text-white transition-colors">{{ t('storefront.footer.order_history', 'Order History') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/account/wishlist')" class="hover:text-white transition-colors">{{ t('storefront.footer.wishlist', 'Wish List') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/contact')" class="hover:text-white transition-colors">{{ t('storefront.footer.contact', 'Contact Us') }}</NuxtLink></li>
          </ul>
        </div>

        <!-- Contact info -->
        <div>
          <h3 class="font-semibold text-white mb-4">{{ t('storefront.footer.contact_us', 'Contact') }}</h3>
          <ul class="space-y-2 text-sm">
            <li class="flex items-center gap-2">
              <UIcon name="i-heroicons-envelope" class="shrink-0" />
              <span>{{ getSetting('store_email', 'info@store.com') }}</span>
            </li>
            <li class="flex items-center gap-2">
              <UIcon name="i-heroicons-phone" class="shrink-0" />
              <span>{{ getSetting('store_phone', '') }}</span>
            </li>
            <li class="flex items-start gap-2">
              <UIcon name="i-heroicons-map-pin" class="shrink-0 mt-0.5" />
              <span>{{ getSetting('store_address', '') }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Bottom bar -->
    <div class="border-t border-gray-800 py-4">
      <div class="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
        <p>&copy; {{ new Date().getFullYear() }} {{ tenantName || 'OpeCart' }}. {{ t('storefront.footer.rights', 'All rights reserved.') }}</p>
        <p>{{ t('storefront.footer.powered_by', 'Powered by OpeCart') }}</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { t, localePath } = useI18n()
const { tenantName, getSetting } = useTenant()
</script>
