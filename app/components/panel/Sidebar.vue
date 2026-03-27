<template>
  <div class="space-y-1" :class="collapsed ? 'px-1' : 'px-3'">
    <UNavigationMenu
      :items="navigationItems"
      orientation="vertical"
      :collapsed="collapsed"
      highlight
      color="primary"
    />
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  collapsed?: boolean
}>(), {
  collapsed: false,
})

const emit = defineEmits<{
  navigate: []
}>()

const { t, localePath } = useI18n()
const authStore = useAuthStore()

const navigationItems = computed(() => {
  const items: any[] = [
    // Dashboard
    [{
      label: t('panel.nav.dashboard', 'Dashboard'),
      icon: 'i-heroicons-squares-2x2',
      to: localePath('/panel'),
      onSelect: () => emit('navigate'),
    }],

    // Catalog
    [{
      label: t('panel.nav.catalog', 'Catalog'),
      icon: 'i-heroicons-tag',
      children: [
        {
          label: t('panel.nav.products', 'Products'),
          to: localePath('/panel/catalog/products'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.categories', 'Categories'),
          to: localePath('/panel/catalog/categories'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.manufacturers', 'Manufacturers'),
          to: localePath('/panel/catalog/manufacturers'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.attributes', 'Attributes'),
          to: localePath('/panel/catalog/attributes'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.options', 'Options'),
          to: localePath('/panel/catalog/options'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.filters', 'Filters'),
          to: localePath('/panel/catalog/filters'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.reviews', 'Reviews'),
          to: localePath('/panel/catalog/reviews'),
          onSelect: () => emit('navigate'),
        },
      ],
    }],

    // Sales
    [{
      label: t('panel.nav.sales', 'Sales'),
      icon: 'i-heroicons-shopping-cart',
      children: [
        {
          label: t('panel.nav.orders', 'Orders'),
          to: localePath('/panel/sales/orders'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.returns', 'Returns'),
          to: localePath('/panel/sales/returns'),
          onSelect: () => emit('navigate'),
        },
      ],
    }],

    // Customers
    [{
      label: t('panel.nav.customers', 'Customers'),
      icon: 'i-heroicons-users',
      to: localePath('/panel/customers'),
      onSelect: () => emit('navigate'),
    }],

    // Marketing
    [{
      label: t('panel.nav.marketing', 'Marketing'),
      icon: 'i-heroicons-megaphone',
      children: [
        {
          label: t('panel.nav.coupons', 'Coupons'),
          to: localePath('/panel/marketing/coupons'),
          onSelect: () => emit('navigate'),
        },
      ],
    }],

    // CMS
    [{
      label: t('panel.nav.cms', 'CMS'),
      icon: 'i-heroicons-document-text',
      children: [
        {
          label: t('panel.nav.pages', 'Pages'),
          to: localePath('/panel/cms/pages'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.articles', 'Articles'),
          to: localePath('/panel/cms/articles'),
          onSelect: () => emit('navigate'),
        },
      ],
    }],

    // Design
    [{
      label: t('panel.nav.design', 'Design'),
      icon: 'i-heroicons-paint-brush',
      children: [
        {
          label: t('panel.nav.themes', 'Themes'),
          to: localePath('/panel/design/themes'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.banners', 'Banners'),
          to: localePath('/panel/design/banners'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.seo_urls', 'SEO URLs'),
          to: localePath('/panel/design/seo-urls'),
          onSelect: () => emit('navigate'),
        },
      ],
    }],

    // Localisation
    [{
      label: t('panel.nav.localisation', 'Localisation'),
      icon: 'i-heroicons-globe-alt',
      children: [
        {
          label: t('panel.nav.languages', 'Languages'),
          to: localePath('/panel/localisation/languages'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.currencies', 'Currencies'),
          to: localePath('/panel/localisation/currencies'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.countries', 'Countries'),
          to: localePath('/panel/localisation/countries'),
          onSelect: () => emit('navigate'),
        },
        {
          label: t('panel.nav.tax', 'Tax'),
          to: localePath('/panel/localisation/tax-classes'),
          onSelect: () => emit('navigate'),
        },
      ],
    }],

    // Settings
    [{
      label: t('panel.nav.settings', 'Settings'),
      icon: 'i-heroicons-cog-6-tooth',
      to: localePath('/panel/settings/general'),
      onSelect: () => emit('navigate'),
    }],

    // Users
    [{
      label: t('panel.nav.users', 'Users'),
      icon: 'i-heroicons-user-group',
      to: localePath('/panel/users'),
      onSelect: () => emit('navigate'),
    }],

    // Reports
    [{
      label: t('panel.nav.reports', 'Reports'),
      icon: 'i-heroicons-chart-bar',
      to: localePath('/panel/reports/sales'),
      onSelect: () => emit('navigate'),
    }],
  ]

  // Tenants — super admin only
  if (authStore.isSuperAdmin) {
    items.push([{
      label: t('panel.nav.tenants', 'Tenants'),
      icon: 'i-heroicons-building-office-2',
      to: localePath('/panel/tenants'),
      onSelect: () => emit('navigate'),
    }])
  }

  return items
})
</script>
