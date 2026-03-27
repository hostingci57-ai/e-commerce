<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.manufacturers.edit', 'Edit Manufacturer') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/catalog/manufacturers" />
    </div>

    <div v-if="loadingItem" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <UForm v-else :state="form" :validate="validate" @submit="onSubmit">
      <UCard>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField :label="t('panel.manufacturers.name', 'Name')" name="name" required class="md:col-span-2">
            <UInput v-model="form.name" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.manufacturers.image', 'Image')" name="image">
            <UInput v-model="form.image" class="w-full" />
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
const route = useRoute()
const router = useRouter()
const itemId = route.params.id as string

const form = reactive({ name: '', image: '', sortOrder: 0, status: true })

const { data: itemData, pending: loadingItem } = await useApi<any>(`/api/panel/catalog/manufacturers/${itemId}`)

watch(itemData, (data) => {
  if (data?.data) {
    const m = data.data
    form.name = m.name || ''
    form.image = m.image || ''
    form.sortOrder = m.sortOrder || 0
    form.status = m.status ?? true
  }
}, { immediate: true })

const saving = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  if (!state.name) errors.push({ name: 'name', message: t('validation.required', 'Required') })
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    await $fetch(`/api/panel/catalog/manufacturers/${itemId}`, { method: 'PUT', body: form })
    router.push('/panel/catalog/manufacturers')
  } catch (err) { console.error('Save failed:', err) } finally { saving.value = false }
}
</script>
