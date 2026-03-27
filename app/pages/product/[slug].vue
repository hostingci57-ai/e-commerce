<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Loading skeleton -->
    <div v-if="pending" class="animate-pulse">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-square" />
        <div class="space-y-4">
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-8 w-3/4" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-6 w-1/4" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-full" />
          <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-2/3" />
        </div>
      </div>
    </div>

    <!-- Product not found -->
    <div v-else-if="!product" class="text-center py-20">
      <UIcon name="i-heroicons-exclamation-circle" class="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        {{ t('product.notFound', 'Product Not Found') }}
      </h1>
      <p class="text-gray-500 mb-6">{{ t('product.notFoundDesc', 'The product you are looking for does not exist.') }}</p>
      <UButton :to="localePath('/')" variant="outline">
        {{ t('common.backToHome', 'Back to Home') }}
      </UButton>
    </div>

    <!-- Product content -->
    <template v-else>
      <!-- Breadcrumb -->
      <nav class="mb-6 text-sm text-gray-500">
        <ol class="flex items-center gap-1.5 flex-wrap">
          <li><NuxtLink :to="localePath('/')" class="hover:text-primary-600">{{ t('nav.home', 'Home') }}</NuxtLink></li>
          <li>/</li>
          <li v-if="product.category">
            <NuxtLink :to="localePath(`/category/${product.category.slug}`)" class="hover:text-primary-600">
              {{ product.category.name }}
            </NuxtLink>
          </li>
          <li v-if="product.category">/</li>
          <li class="text-gray-900 dark:text-white font-medium">{{ product.name }}</li>
        </ol>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        <!-- Left: Product Gallery -->
        <div>
          <!-- Main image -->
          <div class="bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden aspect-square mb-4">
            <img
              :src="activeImage || product.image || '/images/placeholder.png'"
              :alt="product.name"
              class="w-full h-full object-contain"
            >
          </div>

          <!-- Thumbnails -->
          <div v-if="product.images && product.images.length > 0" class="flex gap-2 overflow-x-auto pb-2">
            <button
              v-for="(img, idx) in allImages"
              :key="idx"
              :class="[
                'flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors',
                activeImage === img ? 'border-primary-500' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300',
              ]"
              @click="activeImage = img"
            >
              <img :src="img" :alt="`${product.name} ${idx + 1}`" class="w-full h-full object-cover">
            </button>
          </div>
        </div>

        <!-- Right: Product Info -->
        <div>
          <!-- Title -->
          <h1 class="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {{ product.name }}
          </h1>

          <!-- Rating -->
          <div v-if="product.rating !== undefined" class="flex items-center gap-2 mb-4">
            <div class="flex items-center">
              <UIcon
                v-for="star in 5"
                :key="star"
                :name="star <= product.rating ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
                :class="star <= product.rating ? 'text-yellow-400' : 'text-gray-300'"
                class="w-4 h-4"
              />
            </div>
            <span class="text-sm text-gray-500">
              ({{ product.reviewCount || 0 }} {{ t('product.reviews', 'reviews') }})
            </span>
          </div>

          <!-- Brand -->
          <div v-if="product.manufacturer" class="mb-4">
            <span class="text-sm text-gray-500">{{ t('product.brand', 'Brand') }}:</span>
            <NuxtLink
              :to="localePath(`/manufacturer/${product.manufacturer.slug || product.manufacturer.id}`)"
              class="text-sm text-primary-600 hover:underline ml-1"
            >
              {{ product.manufacturer.name }}
            </NuxtLink>
          </div>

          <!-- Price -->
          <div class="mb-6">
            <div v-if="product.specialPrice && product.specialPrice < product.price" class="flex items-center gap-3">
              <span class="text-3xl font-bold text-red-600">
                {{ formatPrice(product.specialPrice) }}
              </span>
              <span class="text-xl text-gray-400 line-through">
                {{ formatPrice(product.price) }}
              </span>
              <UBadge color="error" variant="subtle" size="sm">
                -{{ Math.round((1 - product.specialPrice / product.price) * 100) }}%
              </UBadge>
            </div>
            <span v-else class="text-3xl font-bold text-gray-900 dark:text-white">
              {{ formatPrice(product.price) }}
            </span>
          </div>

          <!-- Stock status -->
          <div class="mb-6">
            <UBadge
              :color="product.inStock ? 'success' : 'error'"
              variant="subtle"
              size="lg"
            >
              {{ product.inStock ? t('product.inStock', 'In Stock') : t('product.outOfStock', 'Out of Stock') }}
            </UBadge>
          </div>

          <!-- Options -->
          <div v-if="product.options && product.options.length > 0" class="space-y-4 mb-6">
            <div v-for="option in product.options" :key="option.id">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {{ option.name }}
                <span v-if="option.required" class="text-red-500">*</span>
              </label>

              <!-- Color type -->
              <div v-if="option.type === 'color'" class="flex gap-2">
                <button
                  v-for="val in option.values"
                  :key="val.id"
                  :class="[
                    'w-8 h-8 rounded-full border-2 transition-all',
                    selectedOptions[option.id] === val.id ? 'border-primary-500 ring-2 ring-primary-200' : 'border-gray-300',
                  ]"
                  :style="{ backgroundColor: val.colorCode || val.name }"
                  :title="val.name"
                  @click="selectedOptions[option.id] = val.id"
                />
              </div>

              <!-- Select type -->
              <USelect
                v-else
                v-model="selectedOptions[option.id]"
                :items="option.values.map((v: any) => ({ label: v.name + (v.priceModifier ? ` (${v.pricePrefix}${formatPrice(v.priceModifier)})` : ''), value: v.id }))"
                :placeholder="t('product.selectOption', 'Select {name}', { name: option.name })"
                class="w-full"
              />
            </div>
          </div>

          <!-- Quantity + Add to cart -->
          <div class="flex items-center gap-4 mb-6">
            <div class="flex items-center border border-gray-300 dark:border-gray-700 rounded-lg">
              <button
                class="px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-l-lg"
                :disabled="quantity <= (product.minimum || 1)"
                @click="quantity = Math.max(product.minimum || 1, quantity - 1)"
              >
                <UIcon name="i-heroicons-minus" class="w-4 h-4" />
              </button>
              <input
                v-model.number="quantity"
                type="number"
                :min="product.minimum || 1"
                class="w-16 text-center border-0 bg-transparent text-gray-900 dark:text-white focus:ring-0"
              >
              <button
                class="px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-r-lg"
                @click="quantity++"
              >
                <UIcon name="i-heroicons-plus" class="w-4 h-4" />
              </button>
            </div>

            <UButton
              size="lg"
              class="flex-1"
              :disabled="!product.inStock || addingToCart"
              :loading="addingToCart"
              @click="handleAddToCart"
            >
              <UIcon name="i-heroicons-shopping-bag" class="w-5 h-5 mr-2" />
              {{ t('product.addToCart', 'Add to Cart') }}
            </UButton>

            <UButton
              icon="i-heroicons-heart"
              variant="outline"
              color="neutral"
              size="lg"
              :loading="addingToWishlist"
              @click="handleToggleWishlist"
            />

            <UButton
              icon="i-heroicons-arrows-right-left"
              variant="outline"
              color="neutral"
              size="lg"
              @click="handleAddToCompare"
            />
          </div>

          <!-- SKU / Model -->
          <div v-if="product.model || product.sku" class="text-sm text-gray-500 space-y-1 mb-6">
            <p v-if="product.model">{{ t('product.model', 'Model') }}: {{ product.model }}</p>
            <p v-if="product.sku">{{ t('product.sku', 'SKU') }}: {{ product.sku }}</p>
          </div>
        </div>
      </div>

      <!-- Tabs: Description, Specifications, Reviews -->
      <div class="mt-12 border-t border-gray-200 dark:border-gray-800 pt-8">
        <div class="flex border-b border-gray-200 dark:border-gray-800 mb-6 overflow-x-auto">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            :class="[
              'px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors',
              activeTab === tab.key
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
            ]"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- Description -->
        <div v-if="activeTab === 'description'" class="prose dark:prose-invert max-w-none" v-html="product.description" />

        <!-- Specifications -->
        <div v-if="activeTab === 'specifications'">
          <div v-if="product.attributes && product.attributes.length > 0">
            <div
              v-for="group in product.attributes"
              :key="group.name"
              class="mb-6"
            >
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-3">{{ group.name }}</h3>
              <table class="w-full">
                <tbody>
                  <tr
                    v-for="attr in group.attributes"
                    :key="attr.name"
                    class="border-b border-gray-100 dark:border-gray-800"
                  >
                    <td class="py-2 pr-4 text-sm text-gray-500 w-1/3">{{ attr.name }}</td>
                    <td class="py-2 text-sm text-gray-900 dark:text-white">{{ attr.value }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <p v-else class="text-gray-500 text-sm">{{ t('product.noSpecs', 'No specifications available.') }}</p>
        </div>

        <!-- Reviews -->
        <div v-if="activeTab === 'reviews'">
          <div v-if="reviews && reviews.length > 0" class="space-y-6">
            <div
              v-for="review in reviews"
              :key="review.id"
              class="border-b border-gray-100 dark:border-gray-800 pb-6"
            >
              <div class="flex items-center justify-between mb-2">
                <div>
                  <span class="font-medium text-gray-900 dark:text-white">{{ review.author }}</span>
                  <div class="flex items-center gap-1 mt-1">
                    <UIcon
                      v-for="star in 5"
                      :key="star"
                      :name="star <= review.rating ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
                      :class="star <= review.rating ? 'text-yellow-400' : 'text-gray-300'"
                      class="w-3 h-3"
                    />
                  </div>
                </div>
                <span class="text-xs text-gray-400">{{ formatDate(review.createdAt) }}</span>
              </div>
              <p class="text-sm text-gray-600 dark:text-gray-400">{{ review.text }}</p>
            </div>
          </div>
          <p v-else class="text-gray-500 text-sm mb-6">{{ t('product.noReviews', 'No reviews yet. Be the first!') }}</p>

          <!-- Write review form -->
          <div class="mt-6 bg-gray-50 dark:bg-gray-900 rounded-xl p-6">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {{ t('product.writeReview', 'Write a Review') }}
            </h3>
            <UForm :state="reviewForm" class="space-y-4" @submit="handleSubmitReview">
              <UFormField :label="t('product.yourName', 'Your Name')" name="author">
                <UInput v-model="reviewForm.author" class="w-full" />
              </UFormField>

              <UFormField :label="t('product.rating', 'Rating')" name="rating">
                <div class="flex items-center gap-1">
                  <button
                    v-for="star in 5"
                    :key="star"
                    type="button"
                    @click="reviewForm.rating = star"
                  >
                    <UIcon
                      :name="star <= reviewForm.rating ? 'i-heroicons-star-solid' : 'i-heroicons-star'"
                      :class="star <= reviewForm.rating ? 'text-yellow-400' : 'text-gray-300'"
                      class="w-6 h-6"
                    />
                  </button>
                </div>
              </UFormField>

              <UFormField :label="t('product.yourReview', 'Your Review')" name="text">
                <UTextarea v-model="reviewForm.text" :rows="4" class="w-full" />
              </UFormField>

              <UButton type="submit" :loading="submittingReview">
                {{ t('product.submitReview', 'Submit Review') }}
              </UButton>
            </UForm>
          </div>
        </div>
      </div>

      <!-- Related Products -->
      <section v-if="relatedProducts && relatedProducts.length > 0" class="mt-12">
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          {{ t('product.relatedProducts', 'Related Products') }}
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <ProductCard
            v-for="rp in relatedProducts"
            :key="rp.id"
            :product="rp"
          />
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()
const route = useRoute()
const cartStore = useCartStore()
const slug = computed(() => route.params.slug as string)

// Product data
interface ProductOption {
  id: number
  name: string
  type: string
  required: boolean
  values: Array<{
    id: number
    name: string
    colorCode?: string
    priceModifier?: number
    pricePrefix?: string
  }>
}

interface ProductAttribute {
  name: string
  attributes: Array<{ name: string; value: string }>
}

interface ProductDetail {
  id: number
  name: string
  slug: string
  description: string | null
  image: string | null
  images: Array<{ id: number; image: string }>
  price: number
  specialPrice: number | null
  model: string | null
  sku: string | null
  inStock: boolean
  quantity: number
  minimum: number
  rating: number
  reviewCount: number
  manufacturer: { id: number; name: string; slug?: string } | null
  category: { id: number; name: string; slug: string } | null
  options: ProductOption[]
  attributes: ProductAttribute[]
}

interface ReviewItem {
  id: number
  author: string
  text: string
  rating: number
  createdAt: string
}

interface RelatedProduct {
  id: number
  name: string
  slug: string
  image: string | null
  price: number
  specialPrice: number | null
  rating: number
  reviewCount: number
  inStock: boolean
}

const { data: productData, pending } = await useApi<ProductDetail>(`/api/catalog/products/by-slug/${slug.value}`)
const product = computed(() => productData.value?.data || null)

// SEO
useSeoMeta({
  title: () => product.value?.name || t('product.notFound', 'Product Not Found'),
  description: () => product.value?.description?.replace(/<[^>]*>/g, '').slice(0, 160) || '',
})

// Gallery
const activeImage = ref<string | null>(null)
const allImages = computed(() => {
  if (!product.value) return []
  const imgs: string[] = []
  if (product.value.image) imgs.push(product.value.image)
  if (product.value.images) {
    product.value.images.forEach(img => {
      if (img.image && !imgs.includes(img.image)) imgs.push(img.image)
    })
  }
  return imgs
})

watch(product, (val) => {
  if (val?.image) activeImage.value = val.image
}, { immediate: true })

// Options
const selectedOptions = reactive<Record<number, number>>({})

// Quantity
const quantity = ref(1)
watch(product, (val) => {
  if (val?.minimum) quantity.value = val.minimum
}, { immediate: true })

// Tabs
const activeTab = ref('description')
const tabs = computed(() => [
  { key: 'description', label: t('product.description', 'Description') },
  { key: 'specifications', label: t('product.specifications', 'Specifications') },
  { key: 'reviews', label: `${t('product.reviews', 'Reviews')} (${product.value?.reviewCount || 0})` },
])

// Reviews
const { data: reviewData } = await useApi<ReviewItem[]>(
  `/api/catalog/reviews`,
  { query: { productId: product.value?.id }, key: `reviews-${slug.value}` },
)
const reviews = computed(() => reviewData.value?.data || [])

// Related products
const { data: relatedData } = await useApi<RelatedProduct[]>(
  `/api/catalog/products`,
  { query: { related: product.value?.id, limit: 4 }, key: `related-${slug.value}` },
)
const relatedProducts = computed(() => relatedData.value?.data || [])

// Actions
const addingToCart = ref(false)
const addingToWishlist = ref(false)

async function handleAddToCart() {
  if (!product.value) return
  addingToCart.value = true
  try {
    await cartStore.addItem(product.value.id, quantity.value, selectedOptions)
  } finally {
    addingToCart.value = false
  }
}

async function handleToggleWishlist() {
  if (!product.value) return
  addingToWishlist.value = true
  try {
    await $fetch('/api/account/wishlist', {
      method: 'POST',
      body: { productId: product.value.id },
    })
  } catch (err) {
    console.error('[wishlist] Error:', err)
  } finally {
    addingToWishlist.value = false
  }
}

function handleAddToCompare() {
  if (!product.value) return
  // Store compare items in localStorage
  const stored = localStorage.getItem('compare_products')
  const items: number[] = stored ? JSON.parse(stored) : []
  if (!items.includes(product.value.id)) {
    items.push(product.value.id)
    localStorage.setItem('compare_products', JSON.stringify(items))
  }
  navigateTo(localePath('/compare'))
}

// Review form
const reviewForm = reactive({ author: '', rating: 5, text: '' })
const submittingReview = ref(false)

async function handleSubmitReview() {
  if (!product.value || !reviewForm.author || !reviewForm.text) return
  submittingReview.value = true
  try {
    await $fetch('/api/catalog/reviews', {
      method: 'POST',
      body: {
        productId: product.value.id,
        author: reviewForm.author,
        text: reviewForm.text,
        rating: reviewForm.rating,
      },
    })
    reviewForm.author = ''
    reviewForm.text = ''
    reviewForm.rating = 5
    // Refresh reviews
    refreshNuxtData(`reviews-${slug.value}`)
  } catch (err) {
    console.error('[review] Submit error:', err)
  } finally {
    submittingReview.value = false
  }
}

// Helpers
function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString()
}
</script>
