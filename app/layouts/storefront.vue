<template>
  <div class="min-h-screen flex flex-col storefront-themed">
    <!-- Theme-aware Header -->
    <ThemeHeader
      @toggle-mobile-menu="uiStore.toggleMobileMenu()"
      @toggle-search="uiStore.toggleSearch()"
      @open-cart="cartDrawerOpen = true"
    />

    <!-- Mobile search (expandable) -->
    <div v-if="uiStore.searchOpen" class="md:hidden border-t border-gray-100 dark:border-gray-800/50 p-3" :style="{ backgroundColor: 'var(--theme-surface)' }">
      <SearchBar @search="uiStore.closeSearch()" />
    </div>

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

    <!-- Theme-aware Footer -->
    <ThemeFooter />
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
</script>
