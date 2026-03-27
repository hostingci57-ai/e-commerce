<template>
  <div class="min-h-screen flex flex-col bg-white dark:bg-gray-950">
    <!-- Header -->
    <header class="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
      <!-- Top bar -->
      <div class="border-b border-gray-100 dark:border-gray-800/50 hidden sm:block">
        <div class="container mx-auto px-4 py-1.5 flex items-center justify-between text-xs text-gray-500">
          <div class="flex items-center gap-3">
            <span>{{ t('storefront.welcome', 'Welcome to our store') }}</span>
          </div>
          <div class="flex items-center gap-3">
            <LanguageSwitcher />
            <CurrencySwitcher />
          </div>
        </div>
      </div>

      <!-- Main header -->
      <div class="container mx-auto px-4 py-3">
        <div class="flex items-center gap-4">
          <!-- Mobile menu -->
          <UButton
            icon="i-heroicons-bars-3"
            variant="ghost"
            color="neutral"
            class="lg:hidden"
            @click="uiStore.toggleMobileMenu()"
          />

          <!-- Logo -->
          <NuxtLink :to="localePath('/')" class="shrink-0">
            <img
              v-if="logo"
              :src="logo"
              :alt="tenantName"
              class="h-10"
            >
            <span v-else class="text-xl font-bold text-primary">
              {{ tenantName || 'OpeCart' }}
            </span>
          </NuxtLink>

          <!-- Search bar (desktop) -->
          <div class="flex-1 hidden md:block max-w-2xl mx-auto">
            <SearchBar />
          </div>

          <!-- Right actions -->
          <div class="flex items-center gap-2 ml-auto">
            <!-- Search (mobile) -->
            <UButton
              icon="i-heroicons-magnifying-glass"
              variant="ghost"
              color="neutral"
              class="md:hidden"
              @click="uiStore.toggleSearch()"
            />

            <!-- User -->
            <UDropdownMenu
              v-if="authStore.isAuthenticated"
              :items="userMenuItems"
            >
              <UButton variant="ghost" color="neutral">
                <UAvatar
                  :alt="authStore.fullName"
                  size="xs"
                />
              </UButton>
            </UDropdownMenu>
            <UButton
              v-else
              :to="localePath('/login')"
              icon="i-heroicons-user"
              variant="ghost"
              color="neutral"
            />

            <!-- Cart -->
            <UButton
              variant="ghost"
              color="neutral"
              @click="cartDrawerOpen = true"
            >
              <UIcon name="i-heroicons-shopping-bag" />
              <UBadge
                v-if="cartStore.totalItems > 0"
                size="xs"
                color="primary"
                variant="solid"
                :label="cartStore.totalItems"
                class="absolute -top-1 -right-1"
              />
            </UButton>
          </div>
        </div>
      </div>

      <!-- Category navigation (desktop) -->
      <nav class="border-t border-gray-100 dark:border-gray-800/50 hidden lg:block">
        <div class="container mx-auto px-4">
          <ul class="flex items-center gap-6 py-2.5 text-sm">
            <li>
              <NuxtLink :to="localePath('/')" class="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors">
                {{ t('storefront.home', 'Home') }}
              </NuxtLink>
            </li>
            <li v-for="cat in topCategories" :key="cat.id">
              <NuxtLink
                :to="localePath(`/category/${cat.slug}`)"
                class="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors"
              >
                {{ cat.name }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/blog')" class="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors">
                {{ t('storefront.blog', 'Blog') }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </nav>

      <!-- Mobile search (expandable) -->
      <div v-if="uiStore.searchOpen" class="md:hidden border-t border-gray-100 dark:border-gray-800/50 p-3">
        <SearchBar @search="uiStore.closeSearch()" />
      </div>
    </header>

    <!-- Mobile menu slideover -->
    <USlideover
      v-model:open="mobileMenuOpen"
      side="left"
      :title="t('storefront.menu', 'Menu')"
    >
      <template #body>
        <nav class="p-4 space-y-2">
          <NuxtLink
            :to="localePath('/')"
            class="block py-2 px-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            @click="uiStore.closeMobileMenu()"
          >
            {{ t('storefront.home', 'Home') }}
          </NuxtLink>
          <NuxtLink
            v-for="cat in topCategories"
            :key="cat.id"
            :to="localePath(`/category/${cat.slug}`)"
            class="block py-2 px-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            @click="uiStore.closeMobileMenu()"
          >
            {{ cat.name }}
          </NuxtLink>
        </nav>
      </template>
    </USlideover>

    <!-- Cart Drawer -->
    <CartDrawer v-model:open="cartDrawerOpen" />

    <!-- Main Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-gray-900 text-gray-300 mt-auto">
      <!-- Main footer -->
      <div class="container mx-auto px-4 py-12">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <!-- About -->
          <div>
            <h3 class="font-semibold text-white mb-4">{{ tenantName || 'OpeCart' }}</h3>
            <p class="text-sm text-gray-400 leading-relaxed">
              {{ t('storefront.footer.about_text', 'Your trusted online shopping destination.') }}
            </p>
            <!-- Social -->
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
  </div>
</template>

<script setup lang="ts">
const { t, localePath } = useI18n()
const { tenantName, logo, getSetting } = useTenant()
const uiStore = useUiStore()
const authStore = useAuthStore()
const cartStore = useCartStore()

const mobileMenuOpen = computed({
  get: () => uiStore.mobileMenuOpen,
  set: (val: boolean) => { uiStore.mobileMenuOpen = val },
})

const cartDrawerOpen = ref(false)

// Top-level categories for nav (fetched from API)
const { data: categoryData } = await useApi<Array<{ id: number; name: string; slug: string }>>('/api/categories/top')
const topCategories = computed(() => categoryData.value?.data || [])

// User menu items
const userMenuItems = computed(() => [
  [{
    label: t('storefront.my_account', 'My Account'),
    icon: 'i-heroicons-user-circle',
    onSelect: () => navigateTo(localePath('/account')),
  }],
  [{
    label: t('storefront.orders', 'Orders'),
    icon: 'i-heroicons-clipboard-document-list',
    onSelect: () => navigateTo(localePath('/account/orders')),
  }],
  [{
    label: t('storefront.wishlist', 'Wishlist'),
    icon: 'i-heroicons-heart',
    onSelect: () => navigateTo(localePath('/account/wishlist')),
  }],
  [{
    label: t('storefront.logout', 'Logout'),
    icon: 'i-heroicons-arrow-right-on-rectangle',
    onSelect: async () => {
      await authStore.logout()
      navigateTo(localePath('/'))
    },
  }],
])
</script>
