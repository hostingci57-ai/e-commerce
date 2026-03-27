<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold">{{ t('panel.settings.shipping', 'Shipping Settings') }}</h2>

    <UForm :state="form" @submit="onSubmit">
      <div class="space-y-6">
        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.settings.generalShipping', 'General') }}</h3></template>
          <div class="space-y-4">
            <UFormField :label="t('panel.settings.freeShippingThreshold', 'Free Shipping Threshold')">
              <UInput v-model.number="form.free_shipping_threshold" type="number" step="0.01" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.defaultShippingCost', 'Default Shipping Cost')">
              <UInput v-model.number="form.default_shipping_cost" type="number" step="0.01" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <!-- Shipping Methods -->
        <UCard v-for="method in shippingMethods" :key="method.code">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="font-semibold">{{ method.name }}</h3>
              <UToggle v-model="form[`${method.code}_enabled`]" />
            </div>
          </template>
          <div v-if="form[`${method.code}_enabled`]" class="space-y-4">
            <div v-for="field in method.fields" :key="field.key">
              <UFormField :label="field.label">
                <UInput v-model="form[field.key]" :type="field.type || 'text'" class="w-full" />
              </UFormField>
            </div>
          </div>
        </UCard>
      </div>

      <div class="flex justify-end mt-6">
        <UButton type="submit" :label="t('panel.save', 'Save Settings')" :loading="saving" icon="i-heroicons-check" size="lg" />
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })
const { t } = useI18n()

const shippingMethods = [
  {
    code: 'flat_rate', name: t('panel.settings.flatRate', 'Flat Rate'),
    fields: [
      { key: 'flat_rate_cost', label: t('panel.settings.cost', 'Cost'), type: 'number' },
      { key: 'flat_rate_tax_class', label: t('panel.settings.taxClass', 'Tax Class'), type: 'text' },
    ],
  },
  {
    code: 'weight_based', name: t('panel.settings.weightBased', 'Weight Based'),
    fields: [
      { key: 'weight_based_rate', label: t('panel.settings.ratePerKg', 'Rate per kg'), type: 'number' },
      { key: 'weight_based_min', label: t('panel.settings.minimumCost', 'Minimum Cost'), type: 'number' },
    ],
  },
  {
    code: 'local_pickup', name: t('panel.settings.localPickup', 'Local Pickup'),
    fields: [
      { key: 'local_pickup_address', label: t('panel.settings.pickupAddress', 'Pickup Address'), type: 'text' },
    ],
  },
]

const form = reactive<Record<string, any>>({
  free_shipping_threshold: 0, default_shipping_cost: 0,
  flat_rate_enabled: false, flat_rate_cost: 0, flat_rate_tax_class: '',
  weight_based_enabled: false, weight_based_rate: 0, weight_based_min: 0,
  local_pickup_enabled: false, local_pickup_address: '',
})

const { data: settingsData } = await useApi<any>('/api/panel/settings?group=shipping')
watch(settingsData, (data) => {
  if (data?.data) {
    for (const [key, value] of Object.entries(data.data)) {
      if (key in form) {
        form[key] = key.endsWith('_enabled') ? value === 'true' || value === true
          : typeof form[key] === 'number' ? Number(value) : value
      }
    }
  }
}, { immediate: true })

const saving = ref(false)

async function onSubmit() {
  saving.value = true
  try { await $fetch('/api/panel/settings', { method: 'PUT', body: { group: 'shipping', settings: form } }) } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
