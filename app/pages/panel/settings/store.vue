<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold">{{ t('panel.settings.store', 'Store Settings') }}</h2>

    <UForm :state="form" @submit="onSubmit">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.settings.stockSettings', 'Stock Settings') }}</h3></template>
          <div class="space-y-4">
            <UFormField :label="t('panel.settings.displayStock', 'Display Stock')">
              <UToggle v-model="form.display_stock" />
            </UFormField>
            <UFormField :label="t('panel.settings.showOutOfStock', 'Show Out of Stock')">
              <UToggle v-model="form.show_out_of_stock" />
            </UFormField>
            <UFormField :label="t('panel.settings.stockWarningQty', 'Stock Warning Quantity')">
              <UInput v-model.number="form.stock_warning" type="number" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.settings.orderSettings', 'Order Settings') }}</h3></template>
          <div class="space-y-4">
            <UFormField :label="t('panel.settings.orderPrefix', 'Order ID Prefix')">
              <UInput v-model="form.order_prefix" placeholder="ORD-" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.minOrderAmount', 'Minimum Order Amount')">
              <UInput v-model.number="form.min_order_amount" type="number" step="0.01" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.defaultOrderStatus', 'Default Order Status')">
              <USelect v-model="form.default_order_status_id" :items="statusOptions" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.settings.emailSettings', 'Email Notifications') }}</h3></template>
          <div class="space-y-4">
            <UFormField :label="t('panel.settings.orderNotify', 'New Order Notification')">
              <UToggle v-model="form.order_notify" />
            </UFormField>
            <UFormField :label="t('panel.settings.customerNotify', 'Customer Registration Notification')">
              <UToggle v-model="form.customer_notify" />
            </UFormField>
            <UFormField :label="t('panel.settings.notifyEmail', 'Notification Email')">
              <UInput v-model="form.notify_email" type="email" class="w-full" />
            </UFormField>
          </div>
        </UCard>

        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.settings.imageSettings', 'Image Settings') }}</h3></template>
          <div class="space-y-4">
            <UFormField :label="t('panel.settings.productImageWidth', 'Product Image Width')">
              <UInput v-model.number="form.image_product_width" type="number" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.productImageHeight', 'Product Image Height')">
              <UInput v-model.number="form.image_product_height" type="number" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.thumbnailWidth', 'Thumbnail Width')">
              <UInput v-model.number="form.image_thumb_width" type="number" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.settings.thumbnailHeight', 'Thumbnail Height')">
              <UInput v-model.number="form.image_thumb_height" type="number" class="w-full" />
            </UFormField>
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

const form = reactive({
  display_stock: true, show_out_of_stock: true, stock_warning: 5,
  order_prefix: '', min_order_amount: 0, default_order_status_id: null as number | null,
  order_notify: true, customer_notify: true, notify_email: '',
  image_product_width: 500, image_product_height: 500, image_thumb_width: 100, image_thumb_height: 100,
})

const { data: settingsData } = await useApi<any>('/api/panel/settings?group=store')
watch(settingsData, (data) => {
  if (data?.data) {
    for (const [key, value] of Object.entries(data.data)) {
      if (key in form) {
        (form as any)[key] = typeof (form as any)[key] === 'boolean' ? value === 'true' || value === true
          : typeof (form as any)[key] === 'number' ? Number(value) : value
      }
    }
  }
}, { immediate: true })

const { data: statusData } = await useApi<any>('/api/panel/localisation/statuses/list')
const statusOptions = computed(() => (statusData.value?.data || []).map((s: any) => ({ label: s.name, value: s.id })))

const saving = ref(false)

async function onSubmit() {
  saving.value = true
  try { await $fetch('/api/panel/settings', { method: 'PUT', body: { group: 'store', settings: form } }) } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
