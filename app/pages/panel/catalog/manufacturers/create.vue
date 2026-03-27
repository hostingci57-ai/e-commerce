<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.manufacturers.create', 'Create Manufacturer') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/catalog/manufacturers" />
    </div>

    <UForm :state="form" :validate="validate" @submit="onSubmit">
      <UCard>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField :label="t('panel.manufacturers.name', 'Name')" name="name" required class="md:col-span-2">
            <UInput v-model="form.name" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.manufacturers.image', 'Image')" name="image">
            <UInput v-model="form.image" :placeholder="t('panel.imageUrl', 'Image URL')" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.manufacturers.sortOrder', 'Sort Order')" name="sortOrder">
            <UInput v-model.number="form.sortOrder" type="number" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.manufacturers.status', 'Status')" name="status">
            <UToggle v-model="form.status" />
          </UFormField>
        </div>
      </UCard>

      <div class="flex justify-end gap-3 mt-6">
        <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/catalog/manufacturers" />
        <UButton type="submit" :label="t('panel.save', 'Save')" :loading="saving" icon="i-heroicons-check" />
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const router = useRouter()

const form = reactive({ name: '', image: '', sortOrder: 0, status: true })
const saving = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.name) errors.push({ name: 'name', message: t('validation.required', 'Required') })
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    await $fetch('/api/panel/catalog/manufacturers', { method: 'POST', body: form })
    router.push('/panel/catalog/manufacturers')
  } catch (err) { console.error('Save failed:', err) } finally { saving.value = false }
}
</script>
