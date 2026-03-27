<template>
  <header class="border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40" :style="{ backgroundColor: 'var(--theme-background)' }">
    <!-- Single-line minimal header: logo + icons only -->
    <div class="container mx-auto px-4 py-3">
      <div class="flex items-center justify-between">
        <!-- Left: Mobile menu + Logo -->
        <div class="flex items-center gap-3">
          <UButton
            icon="i-heroicons-bars-3"
            variant="ghost"
            color="neutral"
            class="lg:hidden"
            @click="emit('toggleMobileMenu')"
          />

          <NuxtLink :to="localePath('/')" class="shrink-0">
            <img v-if="logo" :src="logo" :alt="tenantName" class="h-8">
            <span v-else class="text-lg font-light tracking-widest uppercase" :style="{ color: 'var(--theme-text)' }">
              {{ tenantName || 'OpeCart' }}
            </span>
          </NuxtLink>
        </div>

        <!-- Center: hidden nav links (desktop only) -->
        <nav class="hidden lg:flex items-center gap-6 text-sm">
          <NuxtLink
            v-for="cat in topCategories"
            :key="cat.id"
            :to="localePath(`/category/${cat.slug}`)"
            class="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            {{ cat.name }}
          </NuxtLink>
        </nav>

        <!-- Right: minimal icons -->
        <div class="flex items-center gap-1">
          <UButton
            icon="i-heroicons-magnifying-glass"
            variant="ghost"
            color="neutral"
            size="sm"
            @click="emit('toggleSearch')"
          />

          <UButton
            v-if="authStore.isAuthenticated"
            :to="localePath('/account')"
            icon="i-heroicons-user"
            variant="ghost"
            color="neutral"
            size="sm"
          />
          <UButton
            v-else
            :to="localePath('/login')"
            icon="i-heroicons-user"
            variant="ghost"
            color="neutral"
            size="sm"
          />

          <UButton variant="ghost" color="neutral" size="sm" @click="emit('openCart')">
            <UIcon name="i-heroicons-shopping-bag" class="w-5 h-5" />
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

const { data: categoryData } = await useApi<Array<{ id: number; name: string; slug: string }>>('/api/categories/top')
const topCategories = computed(() => categoryData.value?.data || [])
</script>
