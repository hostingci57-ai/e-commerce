<template>
  <div class="relative" ref="containerRef">
    <UInput
      v-model="query"
      :placeholder="t('storefront.search.placeholder', 'Search products...')"
      icon="i-heroicons-magnifying-glass"
      size="md"
      class="w-full"
      @focus="showResults = true"
      @keydown.enter="goToSearch"
      @keydown.escape="showResults = false"
    >
      <template #trailing>
        <UButton
          v-if="query"
          icon="i-heroicons-x-mark"
          variant="ghost"
          color="neutral"
          size="xs"
          @click="clearSearch"
        />
      </template>
    </UInput>

    <!-- Autocomplete results -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-1"
    >
      <div
        v-if="showResults && (results.length > 0 || searching)"
        class="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg z-50 overflow-hidden"
      >
        <!-- Loading -->
        <div v-if="searching" class="p-4 text-center">
          <UIcon name="i-heroicons-arrow-path" class="animate-spin text-gray-400 mr-2" />
          <span class="text-sm text-gray-500">{{ t('storefront.search.searching', 'Searching...') }}</span>
        </div>

        <!-- Results -->
        <ul v-else class="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
          <li v-for="item in results" :key="item.id">
            <NuxtLink
              :to="localePath(`/product/${item.slug}`)"
              class="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              @click="selectResult(item)"
            >
              <div class="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                <img
                  v-if="item.image"
                  :src="item.image"
                  :alt="item.name"
                  class="w-full h-full object-cover"
                >
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 dark:text-white truncate">{{ item.name }}</p>
                <p class="text-xs text-primary font-semibold">{{ formatPrice(item.price) }}</p>
              </div>
            </NuxtLink>
          </li>
        </ul>

        <!-- View all -->
        <div v-if="results.length > 0" class="p-2 border-t border-gray-100 dark:border-gray-800">
          <UButton
            block
            variant="ghost"
            :label="t('storefront.search.view_all', 'View all results')"
            size="sm"
            @click="goToSearch"
          />
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
interface SearchResult {
  id: number
  name: string
  slug: string
  image: string | null
  price: number
}

const emit = defineEmits<{
  search: [query: string]
}>()

const { t, localePath } = useI18n()

const query = ref('')
const results = ref<SearchResult[]>([])
const searching = ref(false)
const showResults = ref(false)
const containerRef = ref<HTMLElement | null>(null)

const currencyCode = useCookie<string>('currency', { default: () => 'TRY' })

function formatPrice(amount: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: currencyCode.value,
  }).format(amount)
}

// Debounced search
let debounceTimer: ReturnType<typeof setTimeout> | null = null

watch(query, (val) => {
  if (debounceTimer) clearTimeout(debounceTimer)

  if (!val || val.length < 2) {
    results.value = []
    searching.value = false
    return
  }

  searching.value = true
  debounceTimer = setTimeout(async () => {
    try {
      const res = await $fetch<{ success: boolean; data: SearchResult[] }>('/api/products/search', {
        params: { q: val, limit: 8 },
      })
      if (res.success) {
        results.value = res.data
      }
    } catch {
      results.value = []
    } finally {
      searching.value = false
    }
  }, 300)
})

function goToSearch() {
  if (!query.value) return
  showResults.value = false
  emit('search', query.value)
  navigateTo(localePath(`/search?q=${encodeURIComponent(query.value)}`))
}

function selectResult(_item: SearchResult) {
  showResults.value = false
  query.value = ''
}

function clearSearch() {
  query.value = ''
  results.value = []
  showResults.value = false
}

// Close on click outside
function handleClickOutside(e: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(e.target as Node)) {
    showResults.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
