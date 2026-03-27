<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.coupons.create', 'Create Coupon') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/marketing/coupons" />
    </div>

    <UForm :state="form" :validate="validate" @submit="onSubmit">
      <UCard>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField :label="t('panel.coupons.name', 'Coupon Name')" name="name" required class="md:col-span-2">
            <UInput v-model="form.name" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.coupons.code', 'Code')" name="code" required>
            <UInput v-model="form.code" class="w-full" placeholder="SUMMER2026" />
          </UFormField>
          <UFormField :label="t('panel.coupons.type', 'Type')" name="type">
            <USelect v-model="form.type" :items="typeOptions" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.coupons.discount', 'Discount')" name="discount" required>
            <UInput v-model.number="form.discount" type="number" step="0.01" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.coupons.minTotal', 'Minimum Order Total')" name="total">
            <UInput v-model.number="form.total" type="number" step="0.01" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.coupons.usesTotal', 'Total Uses')" name="usesTotal">
            <UInput v-model.number="form.usesTotal" type="number" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.coupons.usesCustomer', 'Uses Per Customer')" name="usesCustomer">
            <UInput v-model.number="form.usesCustomer" type="number" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.coupons.dateStart', 'Start Date')" name="dateStart">
            <UInput v-model="form.dateStart" type="date" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.coupons.dateEnd', 'End Date')" name="dateEnd">
            <UInput v-model="form.dateEnd" type="date" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.coupons.status', 'Status')" name="status">
            <UToggle v-model="form.status" />
          </UFormField>
        </div>
      </UCard>

      <div class="flex justify-end gap-3 mt-6">
        <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/marketing/coupons" />
        <UButton type="submit" :label="t('panel.save', 'Save')" :loading="saving" icon="i-heroicons-check" />
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const router = useRouter()

const typeOptions = [
  { label: t('panel.coupons.percentage', 'Percentage'), value: 'percentage' },
  { label: t('panel.coupons.fixedAmount', 'Fixed Amount'), value: 'fixed' },
]

const form = reactive({
  name: '', code: '', type: 'percentage', discount: 0, total: 0,
  usesTotal: 0, usesCustomer: 1, dateStart: '', dateEnd: '', status: true,
})

const saving = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.name) errors.push({ name: 'name', message: t('validation.required', 'Required') })
  if (!state.code) errors.push({ name: 'code', message: t('validation.required', 'Required') })
  if (state.discount <= 0) errors.push({ name: 'discount', message: t('validation.minValue', 'Must be greater than 0') })
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    await $fetch('/api/panel/marketing/coupons', { method: 'POST', body: form })
    router.push('/panel/marketing/coupons')
  } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
