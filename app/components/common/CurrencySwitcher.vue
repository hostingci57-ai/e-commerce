<template>
  <UDropdownMenu :items="menuItems">
    <UButton variant="ghost" color="neutral" size="xs" class="gap-1.5">
      <span class="text-xs">{{ activeCurrency?.symbolLeft || activeCurrency?.code || 'TRY' }}</span>
      <UIcon name="i-heroicons-chevron-down" class="text-[10px]" />
    </UButton>
  </UDropdownMenu>
</template>

<script setup lang="ts">
interface CurrencyOption {
  code: string
  title: string
  symbolLeft: string | null
  symbolRight: string | null
}

const selectedCode = useCookie<string>('currency', { default: () => 'TRY' })

// Fetch available currencies
const { data: currencyData } = await useApi<CurrencyOption[]>('/api/currencies')
const currencies = computed<CurrencyOption[]>(() => currencyData.value?.data || [])

const activeCurrency = computed(() =>
  currencies.value.find(c => c.code === selectedCode.value) || currencies.value[0],
)

const menuItems = computed(() => [
  currencies.value.map(currency => ({
    label: `${currency.symbolLeft || ''} ${currency.title} (${currency.code})`.trim(),
    disabled: currency.code === selectedCode.value,
    onSelect: () => {
      selectedCode.value = currency.code
      // Reload to update prices across the app
      reloadNuxtApp()
    },
  })),
])
</script>
