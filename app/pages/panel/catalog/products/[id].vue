<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.products.edit', 'Edit Product') }}</h2>
      <UButton
        :label="t('panel.back', 'Back')"
        variant="outline"
        icon="i-heroicons-arrow-left"
        to="/panel/catalog/products"
      />
    </div>

    <div v-if="loadingProduct" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <UForm v-else :state="form" :validate="validate" @submit="onSubmit">
      <UTabs :items="tabs" class="w-full">
        <template #general>
          <UCard class="mt-4">
            <UTabs :items="languageTabs">
              <template v-for="lang in languages" :key="lang.code" #[lang.code]>
                <div class="space-y-4 mt-4">
                  <UFormField :label="t('panel.products.name', 'Product Name')" :name="`descriptions.${lang.code}.name`" required>
                    <UInput v-model="form.descriptions[lang.code].name" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.products.description', 'Description')" :name="`descriptions.${lang.code}.description`">
                    <UTextarea v-model="form.descriptions[lang.code].description" :rows="5" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.products.metaTitle', 'Meta Title')">
                    <UInput v-model="form.descriptions[lang.code].metaTitle" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.products.metaDescription', 'Meta Description')">
                    <UTextarea v-model="form.descriptions[lang.code].metaDescription" :rows="2" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.products.metaKeyword', 'Meta Keywords')">
                    <UInput v-model="form.descriptions[lang.code].metaKeyword" class="w-full" />
                  </UFormField>
                  <UFormField :label="t('panel.products.tags', 'Tags')">
                    <UInput v-model="form.descriptions[lang.code].tag" class="w-full" />
                  </UFormField>
                </div>
              </template>
            </UTabs>
          </UCard>
        </template>

        <template #data>
          <UCard class="mt-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <UFormField :label="t('panel.products.model', 'Model')" name="model">
                <UInput v-model="form.model" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.sku', 'SKU')" name="sku">
                <UInput v-model="form.sku" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.upc', 'UPC')" name="upc">
                <UInput v-model="form.upc" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.ean', 'EAN')" name="ean">
                <UInput v-model="form.ean" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.price', 'Price')" name="price" required>
                <UInput v-model.number="form.price" type="number" step="0.01" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.cost', 'Cost')" name="cost">
                <UInput v-model.number="form.cost" type="number" step="0.01" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.quantity', 'Quantity')" name="quantity" required>
                <UInput v-model.number="form.quantity" type="number" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.minimum', 'Minimum Qty')" name="minimum">
                <UInput v-model.number="form.minimum" type="number" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.manufacturer', 'Manufacturer')" name="manufacturerId">
                <USelect v-model="form.manufacturerId" :items="manufacturerOptions" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.taxClass', 'Tax Class')" name="taxClassId">
                <USelect v-model="form.taxClassId" :items="taxClassOptions" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.weight', 'Weight')" name="weight">
                <UInput v-model.number="form.weight" type="number" step="0.01" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.dimensions', 'Dimensions (L x W x H)')">
                <div class="flex gap-2">
                  <UInput v-model.number="form.length" type="number" step="0.01" :placeholder="t('panel.products.length', 'L')" class="w-full" />
                  <UInput v-model.number="form.width" type="number" step="0.01" :placeholder="t('panel.products.width', 'W')" class="w-full" />
                  <UInput v-model.number="form.height" type="number" step="0.01" :placeholder="t('panel.products.height', 'H')" class="w-full" />
                </div>
              </UFormField>
              <UFormField :label="t('panel.products.dateAvailable', 'Date Available')">
                <UInput v-model="form.dateAvailable" type="date" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.sortOrder', 'Sort Order')">
                <UInput v-model.number="form.sortOrder" type="number" class="w-full" />
              </UFormField>
              <UFormField :label="t('panel.products.status', 'Status')">
                <UToggle v-model="form.status" />
              </UFormField>
              <UFormField :label="t('panel.products.shipping', 'Requires Shipping')">
                <UToggle v-model="form.shipping" />
              </UFormField>
            </div>
          </UCard>
        </template>

        <template #images>
          <UCard class="mt-4">
            <UFormField :label="t('panel.products.mainImage', 'Main Image')">
              <UInput v-model="form.image" class="w-full" />
            </UFormField>
            <div class="mt-4">
              <h4 class="font-medium mb-2">{{ t('panel.products.additionalImages', 'Additional Images') }}</h4>
              <div class="space-y-2">
                <div v-for="(img, idx) in form.images" :key="idx" class="flex items-center gap-2">
                  <UInput v-model="form.images[idx].image" class="flex-1" />
                  <UInput v-model.number="form.images[idx].sortOrder" type="number" placeholder="Sort" class="w-20" />
                  <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="form.images.splice(idx, 1)" />
                </div>
              </div>
              <UButton
                :label="t('panel.products.addImage', 'Add Image')"
                variant="outline"
                icon="i-heroicons-plus"
                size="sm"
                class="mt-2"
                @click="form.images.push({ image: '', sortOrder: form.images.length })"
              />
            </div>
          </UCard>
        </template>

        <template #categories>
          <UCard class="mt-4">
            <div class="space-y-2 max-h-96 overflow-y-auto">
              <label v-for="cat in allCategories" :key="cat.id" class="flex items-center gap-2 cursor-pointer py-1">
                <input type="checkbox" :value="cat.id" v-model="form.categoryIds" class="rounded">
                <span :style="{ paddingLeft: `${(cat.level || 0) * 16}px` }">{{ cat.name }}</span>
              </label>
            </div>
          </UCard>
        </template>

        <template #seo>
          <UCard class="mt-4">
            <UTabs :items="languageTabs">
              <template v-for="lang in languages" :key="`seo-${lang.code}`" #[lang.code]>
                <div class="space-y-4 mt-4">
                  <UFormField :label="t('panel.products.slug', 'SEO URL Slug')">
                    <UInput v-model="form.descriptions[lang.code].slug" class="w-full" />
                  </UFormField>
                </div>
              </template>
            </UTabs>
          </UCard>
        </template>
      </UTabs>

      <div class="flex justify-end gap-3 mt-6">
        <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" to="/panel/catalog/products" />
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
const { locales } = useLanguages()
const productId = route.params.id as string

const languages = computed(() => locales.value || [])

const tabs = [
  { label: t('panel.products.tabGeneral', 'General'), value: 'general', slot: 'general' },
  { label: t('panel.products.tabData', 'Data'), value: 'data', slot: 'data' },
  { label: t('panel.products.tabImages', 'Images'), value: 'images', slot: 'images' },
  { label: t('panel.products.tabCategories', 'Categories'), value: 'categories', slot: 'categories' },
  { label: t('panel.products.tabSeo', 'SEO'), value: 'seo', slot: 'seo' },
]

const languageTabs = computed(() =>
  languages.value.map(l => ({ label: l.nativeName || l.name, value: l.code, slot: l.code })),
)

interface DescriptionForm {
  name: string; description: string; metaTitle: string; metaDescription: string; metaKeyword: string; tag: string; slug: string
}

const form = reactive({
  model: '',
  sku: '',
  upc: '',
  ean: '',
  price: 0,
  cost: 0,
  quantity: 0,
  minimum: 1,
  manufacturerId: null as number | null,
  taxClassId: null as number | null,
  weight: 0,
  length: 0,
  width: 0,
  height: 0,
  dateAvailable: '',
  sortOrder: 0,
  status: true,
  shipping: true,
  image: '',
  images: [] as Array<{ image: string; sortOrder: number }>,
  categoryIds: [] as number[],
  descriptions: {} as Record<string, DescriptionForm>,
})

// Fetch product
const { data: productData, pending: loadingProduct } = await useApi<any>(`/api/panel/catalog/products/${productId}`)

watch(productData, (data) => {
  if (data?.data) {
    const p = data.data
    Object.assign(form, {
      model: p.model || '',
      sku: p.sku || '',
      upc: p.upc || '',
      ean: p.ean || '',
      price: p.price || 0,
      cost: p.cost || 0,
      quantity: p.quantity || 0,
      minimum: p.minimum || 1,
      manufacturerId: p.manufacturerId,
      taxClassId: p.taxClassId,
      weight: p.weight || 0,
      length: p.length || 0,
      width: p.width || 0,
      height: p.height || 0,
      dateAvailable: p.dateAvailable ? new Date(p.dateAvailable).toISOString().split('T')[0] : '',
      sortOrder: p.sortOrder || 0,
      status: p.status ?? true,
      shipping: p.shipping ?? true,
      image: p.image || '',
      images: p.images || [],
      categoryIds: p.categoryIds || [],
    })
    // Map descriptions by language code
    if (p.descriptions) {
      for (const desc of p.descriptions) {
        const lang = languages.value.find(l => l.id === desc.languageId)
        if (lang) {
          form.descriptions[lang.code] = {
            name: desc.name || '',
            description: desc.description || '',
            metaTitle: desc.metaTitle || '',
            metaDescription: desc.metaDescription || '',
            metaKeyword: desc.metaKeyword || '',
            tag: desc.tag || '',
            slug: desc.slug || '',
          }
        }
      }
    }
  }
}, { immediate: true })

// Init descriptions for all languages
watch(languages, () => {
  for (const lang of languages.value) {
    if (!form.descriptions[lang.code]) {
      form.descriptions[lang.code] = { name: '', description: '', metaTitle: '', metaDescription: '', metaKeyword: '', tag: '', slug: '' }
    }
  }
}, { immediate: true })

// Lookups
const { data: mfData } = await useApi<Array<{ id: number; name: string }>>('/api/panel/catalog/manufacturers/list')
const manufacturerOptions = computed(() => {
  const items = mfData.value?.data || []
  return [{ label: t('panel.none', '-- None --'), value: null }, ...items.map(m => ({ label: m.name, value: m.id }))]
})

const { data: tcData } = await useApi<Array<{ id: number; title: string }>>('/api/panel/localisation/tax-classes/list')
const taxClassOptions = computed(() => {
  const items = tcData.value?.data || []
  return [{ label: t('panel.none', '-- None --'), value: null }, ...items.map(tc => ({ label: tc.title, value: tc.id }))]
})

const { data: catData } = await useApi<Array<{ id: number; name: string; level: number }>>('/api/panel/catalog/categories/tree')
const allCategories = computed(() => catData.value?.data || [])

const saving = ref(false)

function validate(state: typeof form) {
  const errors: Array<{ name: string; message: string }> = []
  const defaultLang = languages.value[0]?.code
  if (defaultLang && !state.descriptions[defaultLang]?.name) {
    errors.push({ name: `descriptions.${defaultLang}.name`, message: t('validation.required', 'This field is required') })
  }
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    await $fetch(`/api/panel/catalog/products/${productId}`, {
      method: 'PUT',
      body: form,
    })
    router.push('/panel/catalog/products')
  } catch (err) {
    console.error('Save failed:', err)
  } finally {
    saving.value = false
  }
}
</script>
