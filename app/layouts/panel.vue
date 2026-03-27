<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950">
    <!-- Mobile sidebar overlay -->
    <USlideover
      v-model:open="mobileMenuOpen"
      side="left"
      :title="t('panel.navigation', 'Navigation')"
    >
      <template #body>
        <PanelSidebar @navigate="uiStore.closeMobileMenu()" />
      </template>
    </USlideover>

    <div class="flex">
      <!-- Desktop Sidebar -->
      <aside
        class="hidden lg:flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 h-screen sticky top-0 transition-all duration-200"
        :class="sidebarCollapsed ? 'w-16' : 'w-64'"
      >
        <!-- Logo -->
        <div class="h-16 flex items-center px-4 border-b border-gray-200 dark:border-gray-800">
          <NuxtLink :to="localePath('/panel')" class="flex items-center gap-2 overflow-hidden">
            <img
              v-if="logo"
              :src="logo"
              :alt="tenantName"
              class="h-8 w-8 shrink-0 object-contain"
            >
            <UIcon v-else name="i-heroicons-squares-2x2-solid" class="text-primary text-xl shrink-0" />
            <span v-if="!sidebarCollapsed" class="font-semibold text-sm truncate">
              {{ tenantName || 'OpeCart' }}
            </span>
          </NuxtLink>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 overflow-y-auto py-4">
          <PanelSidebar :collapsed="sidebarCollapsed" />
        </nav>

        <!-- Collapse toggle -->
        <div class="p-2 border-t border-gray-200 dark:border-gray-800">
          <UButton
            :icon="sidebarCollapsed ? 'i-heroicons-chevron-right' : 'i-heroicons-chevron-left'"
            variant="ghost"
            color="neutral"
            block
            @click="uiStore.toggleSidebar()"
          />
        </div>
      </aside>

      <!-- Main Content Area -->
      <div class="flex-1 flex flex-col min-h-screen">
        <!-- Top Header -->
        <header class="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center px-4 gap-4 sticky top-0 z-30">
          <!-- Mobile menu button -->
          <UButton
            icon="i-heroicons-bars-3"
            variant="ghost"
            color="neutral"
            class="lg:hidden"
            @click="uiStore.toggleMobileMenu()"
          />

          <!-- Search -->
          <div class="flex-1 max-w-md">
            <UInput
              :placeholder="t('panel.search', 'Search...')"
              icon="i-heroicons-magnifying-glass"
              class="w-full"
              @focus="uiStore.toggleSearch()"
            />
          </div>

          <div class="flex items-center gap-2 ml-auto">
            <!-- Language switcher -->
            <LanguageSwitcher />

            <!-- Notifications -->
            <UButton
              icon="i-heroicons-bell"
              variant="ghost"
              color="neutral"
            >
              <template #trailing>
                <UBadge size="xs" color="error" variant="solid" :label="notificationCount" v-if="notificationCount > 0" />
              </template>
            </UButton>

            <!-- User menu -->
            <UDropdownMenu
              :items="userMenuItems"
            >
              <UButton variant="ghost" color="neutral" class="gap-2">
                <UAvatar
                  :src="authStore.user?.avatar || undefined"
                  :alt="authStore.fullName"
                  size="xs"
                />
                <span class="hidden sm:inline text-sm">{{ authStore.fullName }}</span>
                <UIcon name="i-heroicons-chevron-down" class="text-xs" />
              </UButton>
            </UDropdownMenu>
          </div>
        </header>

        <!-- Breadcrumb -->
        <div class="px-4 py-3 border-b border-gray-100 dark:border-gray-800/50">
          <UBreadcrumb :items="breadcrumbItems" />
        </div>

        <!-- Page Content -->
        <main class="flex-1 p-4 lg:p-6">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { t, localePath } = useI18n()
const { tenantName, logo } = useTenant()
const uiStore = useUiStore()
const authStore = useAuthStore()
const route = useRoute()

const sidebarCollapsed = computed(() => uiStore.sidebarCollapsed)
const mobileMenuOpen = computed({
  get: () => uiStore.mobileMenuOpen,
  set: (val: boolean) => { uiStore.mobileMenuOpen = val },
})

// Notification count (placeholder — will be replaced with real data)
const notificationCount = ref(0)

// User dropdown menu
const userMenuItems = computed(() => [
  [{
    label: t('panel.profile', 'Profile'),
    icon: 'i-heroicons-user-circle',
    onSelect: () => navigateTo(localePath('/panel/users/profile')),
  }],
  [{
    label: t('panel.settings', 'Settings'),
    icon: 'i-heroicons-cog-6-tooth',
    onSelect: () => navigateTo(localePath('/panel/settings/general')),
  }],
  [{
    label: t('panel.logout', 'Logout'),
    icon: 'i-heroicons-arrow-right-on-rectangle',
    onSelect: async () => {
      await authStore.logout()
      navigateTo('/panel/login')
    },
  }],
])

// Breadcrumb from route path
const breadcrumbItems = computed(() => {
  const segments = route.path.split('/').filter(Boolean)

  // Remove locale prefix if present
  const { locales } = useI18n()
  if (segments[0] && locales.value.some(l => l.code === segments[0])) {
    segments.shift()
  }

  const items: Array<{ label: string; to?: string }> = []
  let currentPath = ''

  for (const segment of segments) {
    currentPath += `/${segment}`
    const label = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')
    items.push({
      label: t(`panel.breadcrumb.${segment}`, label),
      to: localePath(currentPath),
    })
  }

  return items
})
</script>
