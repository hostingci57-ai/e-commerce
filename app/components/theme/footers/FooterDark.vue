<template>
  <footer class="mt-auto bg-gray-950 text-gray-400">
    <!-- Newsletter section -->
    <div class="border-b border-gray-800/50">
      <div class="container mx-auto px-4 py-10">
        <div class="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 class="text-white font-semibold text-lg mb-1">{{ t('storefront.footer.newsletter_title', 'Subscribe to our newsletter') }}</h3>
            <p class="text-sm text-gray-500">{{ t('storefront.footer.newsletter_desc', 'Get the latest updates, deals and exclusive offers.') }}</p>
          </div>
          <div class="flex items-center gap-2 w-full md:w-auto">
            <UInput
              v-model="newsletterEmail"
              :placeholder="t('storefront.footer.newsletter_placeholder', 'Enter your email')"
              type="email"
              size="md"
              class="flex-1 md:w-72"
            />
            <UButton
              :label="t('storefront.footer.subscribe', 'Subscribe')"
              color="primary"
              @click="subscribeNewsletter"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Wide dark footer -->
    <div class="container mx-auto px-4 py-16">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <!-- Brand section -->
        <div class="lg:col-span-2">
          <NuxtLink :to="localePath('/')" class="inline-block mb-4">
            <img v-if="logo" :src="logo" :alt="tenantName" class="h-10 brightness-0 invert">
            <span v-else class="text-2xl font-bold text-white">{{ tenantName || 'OpeCart' }}</span>
          </NuxtLink>
          <p class="text-sm text-gray-500 leading-relaxed max-w-md">
            {{ t('storefront.footer.about_text', 'Your trusted online shopping destination.') }}
          </p>
          <div class="flex gap-4 mt-6">
            <UButton icon="i-simple-icons-facebook" variant="ghost" color="neutral" size="sm" class="text-gray-500 hover:text-white" />
            <UButton icon="i-simple-icons-x" variant="ghost" color="neutral" size="sm" class="text-gray-500 hover:text-white" />
            <UButton icon="i-simple-icons-instagram" variant="ghost" color="neutral" size="sm" class="text-gray-500 hover:text-white" />
            <UButton icon="i-simple-icons-youtube" variant="ghost" color="neutral" size="sm" class="text-gray-500 hover:text-white" />
          </div>
        </div>

        <!-- Quick Links -->
        <div>
          <h3 class="font-semibold text-white mb-5 text-sm uppercase tracking-wider">{{ t('storefront.footer.quick_links', 'Quick Links') }}</h3>
          <ul class="space-y-3 text-sm">
            <li><NuxtLink :to="localePath('/page/about')" class="hover:text-white transition-colors">{{ t('storefront.footer.about_us', 'About Us') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/delivery')" class="hover:text-white transition-colors">{{ t('storefront.footer.delivery', 'Delivery Information') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/privacy')" class="hover:text-white transition-colors">{{ t('storefront.footer.privacy', 'Privacy Policy') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/terms')" class="hover:text-white transition-colors">{{ t('storefront.footer.terms', 'Terms & Conditions') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/page/contact')" class="hover:text-white transition-colors">{{ t('storefront.footer.contact', 'Contact Us') }}</NuxtLink></li>
          </ul>
        </div>

        <!-- Contact -->
        <div>
          <h3 class="font-semibold text-white mb-5 text-sm uppercase tracking-wider">{{ t('storefront.footer.contact_us', 'Contact') }}</h3>
          <ul class="space-y-3 text-sm">
            <li class="flex items-center gap-3">
              <UIcon name="i-heroicons-envelope" class="shrink-0 text-gray-600" />
              <span>{{ getSetting('store_email', 'info@store.com') }}</span>
            </li>
            <li class="flex items-center gap-3">
              <UIcon name="i-heroicons-phone" class="shrink-0 text-gray-600" />
              <span>{{ getSetting('store_phone', '') }}</span>
            </li>
            <li class="flex items-start gap-3">
              <UIcon name="i-heroicons-map-pin" class="shrink-0 text-gray-600 mt-0.5" />
              <span>{{ getSetting('store_address', '') }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Bottom bar -->
    <div class="border-t border-gray-800/50 py-5">
      <div class="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-600">
        <p>&copy; {{ new Date().getFullYear() }} {{ tenantName || 'OpeCart' }}. {{ t('storefront.footer.rights', 'All rights reserved.') }}</p>
        <p>{{ t('storefront.footer.powered_by', 'Powered by OpeCart') }}</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { t, localePath } = useI18n()
const { tenantName, logo, getSetting } = useTenant()

const newsletterEmail = ref('')

function subscribeNewsletter() {
  if (!newsletterEmail.value) return
  // TODO: API call to subscribe newsletter
  newsletterEmail.value = ''
}
</script>
