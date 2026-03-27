<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold">{{ t('panel.settings.payments', 'Payment Settings') }}</h2>

    <UForm :state="form" @submit="onSubmit">
      <div class="space-y-6">
        <!-- Payment Methods -->
        <UCard v-for="method in paymentMethods" :key="method.code">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="font-semibold">{{ method.name }}</h3>
              <UToggle v-model="form[`${method.code}_enabled`]" />
            </div>
          </template>
          <div v-if="form[`${method.code}_enabled`]" class="space-y-4">
            <div v-for="field in method.fields" :key="field.key" class="space-y-1">
              <UFormField :label="field.label">
                <UInput
                  v-if="field.type !== 'select'"
                  v-model="form[field.key]"
                  :type="field.type || 'text'"
                  :placeholder="field.placeholder"
                  class="w-full"
                />
                <USelect
                  v-else
                  v-model="form[field.key]"
                  :items="field.options || []"
                  class="w-full"
                />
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

const paymentMethods = [
  {
    code: 'stripe', name: 'Stripe',
    fields: [
      { key: 'stripe_public_key', label: t('panel.settings.publicKey', 'Public Key'), type: 'text', placeholder: 'pk_...' },
      { key: 'stripe_secret_key', label: t('panel.settings.secretKey', 'Secret Key'), type: 'password', placeholder: 'sk_...' },
      { key: 'stripe_mode', label: t('panel.settings.mode', 'Mode'), type: 'select', options: [{ label: 'Test', value: 'test' }, { label: 'Live', value: 'live' }] },
    ],
  },
  {
    code: 'paypal', name: 'PayPal',
    fields: [
      { key: 'paypal_client_id', label: t('panel.settings.clientId', 'Client ID'), type: 'text' },
      { key: 'paypal_secret', label: t('panel.settings.clientSecret', 'Client Secret'), type: 'password' },
      { key: 'paypal_mode', label: t('panel.settings.mode', 'Mode'), type: 'select', options: [{ label: 'Sandbox', value: 'sandbox' }, { label: 'Live', value: 'live' }] },
    ],
  },
  {
    code: 'bank_transfer', name: t('panel.settings.bankTransfer', 'Bank Transfer'),
    fields: [
      { key: 'bank_transfer_instructions', label: t('panel.settings.instructions', 'Instructions'), type: 'textarea' },
      { key: 'bank_transfer_account', label: t('panel.settings.bankAccount', 'Bank Account'), type: 'text' },
    ],
  },
  {
    code: 'cod', name: t('panel.settings.cashOnDelivery', 'Cash on Delivery'),
    fields: [
      { key: 'cod_min_order', label: t('panel.settings.minOrder', 'Minimum Order'), type: 'number' },
      { key: 'cod_fee', label: t('panel.settings.fee', 'Fee'), type: 'number' },
    ],
  },
]

const form = reactive<Record<string, any>>({
  stripe_enabled: false, stripe_public_key: '', stripe_secret_key: '', stripe_mode: 'test',
  paypal_enabled: false, paypal_client_id: '', paypal_secret: '', paypal_mode: 'sandbox',
  bank_transfer_enabled: false, bank_transfer_instructions: '', bank_transfer_account: '',
  cod_enabled: false, cod_min_order: 0, cod_fee: 0,
})

const { data: settingsData } = await useApi<any>('/api/panel/settings?group=payment')
watch(settingsData, (data) => {
  if (data?.data) {
    for (const [key, value] of Object.entries(data.data)) {
      if (key in form) {
        form[key] = key.endsWith('_enabled') ? value === 'true' || value === true : value
      }
    }
  }
}, { immediate: true })

const saving = ref(false)

async function onSubmit() {
  saving.value = true
  try { await $fetch('/api/panel/settings', { method: 'PUT', body: { group: 'payment', settings: form } }) } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
