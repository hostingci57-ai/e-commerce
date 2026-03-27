<template>
  <header class="border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40" :style="{ backgroundColor: 'var(--theme-surface)' }">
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

    <!-- Main header row -->
    <div class="container mx-auto px-4 py-3">
      <div class="flex items-center gap-4">
        <UButton
          icon="i-heroicons-bars-3"
          variant="ghost"
          color="neutral"
          class="lg:hidden"
          @click="emit('toggleMobileMenu')"
        />

        <!-- Logo -->
        <NuxtLink :to="localePath('/')" class="shrink-0">
          <img v-if="logo" :src="logo" :alt="tenantName" class="h-10">
          <span v-else class="text-xl font-bold" :style="{ color: 'var(--theme-primary)' }">
            {{ tenantName || 'OpeCart' }}
          </span>
        </NuxtLink>

        <!-- Search bar -->
        <div class="flex-1 hidden md:block max-w-2xl mx-auto">
          <SearchBar />
        </div>

        <!-- Right actions -->
        <div class="flex items-center gap-2 ml-auto">
          <UButton
            icon="i-heroicons-magnifying-glass"
            variant="ghost"
            color="neutral"
            class="md:hidden"
            @click="emit('toggleSearch')"
          />

          <UDropdownMenu v-if="authStore.isAuthenticated" :items="userMenuItems">
            <UButton variant="ghost" color="neutral">
              <UAvatar :alt="authStore.fullName" size="xs" />
            </UButton>
          </UDropdownMenu>
          <UButton
            v-else
            :to="localePath('/login')"
            icon="i-heroicons-user"
            variant="ghost"
            color="neutral"
          />

          <UButton variant="ghost" color="neutral" @click="emit('openCart')">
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

    <!-- Mega menu navigation bar -->
    <nav class="border-t border-gray-100 dark:border-gray-800/50 hidden lg:block" :style="{ backgroundColor: 'var(--theme-primary)' }">
      <div class="container mx-auto px-4">
        <ul class="flex items-center gap-0 text-sm">
          <li>
            <NuxtLink
              :to="localePath('/')"
              class="block px-4 py-3 text-white/90 hover:text-white hover:bg-white/10 transition-colors font-medium"
            >
              {{ t('storefront.home', 'Home') }}
            </NuxtLink>
          </li>
          <li
            v-for="cat in topCategories"
            :key="cat.id"
            class="relative group"
          >
            <NuxtLink
              :to="localePath(`/category/${cat.slug}`)"
              class="block px-4 py-3 text-white/90 hover:text-white hover:bg-white/10 transition-colors font-medium"
            >
              {{ cat.name }}
            </NuxtLink>

            <!-- Mega dropdown placeholder (expandable with subcategories) -->
            <div
              v-if="cat.children && cat.children.length > 0"
              class="absolute left-0 top-full bg-white dark:bg-gray-900 shadow-lg border border-gray-200 dark:border-gray-700 rounded-b-lg p-4 min-w-[200px] hidden group-hover:block z-50"
            >
              <NuxtLink
                v-for="sub in cat.children"
                :key="sub.id"
                :to="localePath(`/category/${sub.slug}`)"
                class="block py-1.5 px-2 text-gray-700 dark:text-gray-300 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors text-sm"
              >
                {{ sub.name }}
              </NuxtLink>
            </div>
          </li>
          <li>
            <NuxtLink
              :to="localePath('/blog')"
              class="block px-4 py-3 text-white/90 hover:text-white hover:bg-white/10 transition-colors font-medium"
            >
              {{ t('storefront.blog', 'Blog') }}
            </NuxtLink>
          </li>
        </ul>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  toggleMobileMenu: []
  toggleSearch: []
  openCart: []
}>()

const { t, localePath } = useI18n()
const { tenantName, logo } = useTenant()
const authStore = useAuthStore()
const cartStore = useCartStore()

const { data: categoryData } = await useApi<Array<{ id: number; name: string; slug: string; children?: Array<{ id: number; name: string; slug: string }> }>>('/api/categories/top')
const topCategories = computed(() => categoryData.value?.data || [])

const userMenuItems = computed(() => [
  [{ label: t('storefront.my_account', 'My Account'), icon: 'i-heroicons-user-circle', onSelect: () => navigateTo(localePath('/account')) }],
  [{ label: t('storefront.orders', 'Orders'), icon: 'i-heroicons-clipboard-document-list', onSelect: () => navigateTo(localePath('/account/orders')) }],
  [{ label: t('storefront.wishlist', 'Wishlist'), icon: 'i-heroicons-heart', onSelect: () => navigateTo(localePath('/account/wishlist')) }],
  [{ label: t('storefront.logout', 'Logout'), icon: 'i-heroicons-arrow-right-on-rectangle', onSelect: async () => { await authStore.logout(); navigateTo(localePath('/')) } }],
])
</script>
