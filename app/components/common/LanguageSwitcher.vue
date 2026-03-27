<template>
  <UDropdownMenu :items="menuItems">
    <UButton variant="ghost" color="neutral" size="xs" class="gap-1.5">
      <img
        v-if="currentLocale?.image"
        :src="currentLocale.image"
        :alt="currentLocale.code"
        class="w-4 h-3 object-cover rounded-sm"
      >
      <span class="text-xs uppercase">{{ currentLocale?.code || 'TR' }}</span>
      <UIcon name="i-heroicons-chevron-down" class="text-[10px]" />
    </UButton>
  </UDropdownMenu>
</template>

<script setup lang="ts">
const { locale, locales, switchLocalePath } = useI18n()
const { switchLocale } = useLanguages()

const currentLocale = computed(() =>
  locales.value.find(l => l.code === locale.value),
)

const menuItems = computed(() => [
  locales.value.map(lang => ({
    label: lang.nativeName || lang.name,
    icon: lang.image ? undefined : 'i-heroicons-language',
    disabled: lang.code === locale.value,
    onSelect: () => {
      switchLocale(lang.code)
      navigateTo(switchLocalePath(lang.code))
    },
  })),
])
</script>
