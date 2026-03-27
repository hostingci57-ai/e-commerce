<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.banners.edit', 'Edit Banner') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/design/banners" />
    </div>

    <div v-if="loadingItem" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <UForm v-else :state="form" :validate="validate" @submit="onSubmit">
      <UCard>
        <div class="space-y-4">
          <UFormField :label="t('panel.banners.name', 'Banner Name')" name="name" required>
            <UInput v-model="form.name" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.banners.status', 'Status')">
            <UToggle v-model="form.status" />
          </UFormField>

          <div>
            <div class="flex items-center justify-between mb-3">
              <h4 class="font-medium">{{ t('panel.banners.images', 'Banner Images') }}</h4>
              <UButton :label="t('panel.banners.addImage', 'Add Image')" variant="outline" icon="i-heroicons-plus" size="sm" @click="addImage" />
            </div>
            <div class="space-y-4">
              <UCard v-for="(img, idx) in form.images" :key="idx">
                <div class="flex items-start justify-between mb-3">
                  <span class="text-sm font-medium text-gray-500">#{{ idx + 1 }}</span>
                  <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="xs" @click="form.images.splice(idx, 1)" />
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <UFormField :label="t('panel.banners.imageUrl', 'Image')"><UInput v-model="img.image" class="w-full" /></UFormField>
                  <UFormField :label="t('panel.banners.link', 'Link')"><UInput v-model="img.link" class="w-full" /></UFormField>
                  <UFormField :label="t('panel.banners.title', 'Title')"><UInput v-model="img.title" class="w-full" /></UFormField>
                  <UFormField :label="t('panel.banners.sortOrder', 'Sort Order')"><UInput v-model.number="img.sortOrder" type="number" class="w-full" /></UFormField>
                </div>
              </UCard>
            </div>
          </div>
        </div>
      </UCard>

      <div class="flex justify-end gap-3 mt-6">
        <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/design/banners" />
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

const form = reactive({
  name: '', status: true,
  images: [] as Array<{ image: string; link: string; title: string; sortOrder: number }>,
})

function addImage() { form.images.push({ image: '', link: '', title: '', sortOrder: form.images.length }) }

const { data: itemData, pending: loadingItem } = await useApi<any>(`/api/panel/design/banners/${itemId}`)

watch(itemData, (data) => {
  if (data?.data) {
    const b = data.data
    form.name = b.name || ''; form.status = b.status ?? true
    form.images = (b.images || []).map((i: any) => ({ image: i.image || '', link: i.link || '', title: i.title || '', sortOrder: i.sortOrder || 0 }))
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
    await $fetch(`/api/panel/design/banners/${itemId}`, { method: 'PUT', body: form })
    router.push('/panel/design/banners')
  } catch (err) { console.error(err) } finally { saving.value = false }
}
</script>
