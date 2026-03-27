<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
      {{ t('blog.title', 'Blog') }}
    </h1>

    <!-- Loading -->
    <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="i in 6" :key="i" class="animate-pulse">
        <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-video" />
        <div class="bg-gray-200 dark:bg-gray-800 rounded h-5 mt-4 w-3/4" />
        <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-2 w-full" />
        <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 mt-1 w-2/3" />
      </div>
    </div>

    <!-- Articles -->
    <div v-else-if="articles.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <NuxtLink
        v-for="article in articles"
        :key="article.id"
        :to="localePath(`/blog/${article.slug}`)"
        class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden group hover:shadow-lg transition-shadow"
      >
        <!-- Image -->
        <div class="aspect-video bg-gray-100 dark:bg-gray-800 overflow-hidden">
          <img
            v-if="article.image"
            :src="article.image"
            :alt="article.title"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform"
          >
          <div v-else class="w-full h-full flex items-center justify-center">
            <UIcon name="i-heroicons-document-text" class="w-12 h-12 text-gray-400" />
          </div>
        </div>

        <!-- Content -->
        <div class="p-5">
          <!-- Topic -->
          <UBadge v-if="article.topic" color="primary" variant="subtle" size="xs" class="mb-2">
            {{ article.topic }}
          </UBadge>

          <h2 class="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 mb-2 line-clamp-2">
            {{ article.title }}
          </h2>

          <p v-if="article.description" class="text-sm text-gray-500 line-clamp-3 mb-3">
            {{ article.description }}
          </p>

          <div class="flex items-center gap-2 text-xs text-gray-400">
            <UIcon name="i-heroicons-calendar" class="w-3.5 h-3.5" />
            <span>{{ formatDate(article.createdAt) }}</span>
          </div>
        </div>
      </NuxtLink>
    </div>

    <!-- Empty state -->
    <div v-else class="text-center py-20">
      <UIcon name="i-heroicons-document-text" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {{ t('blog.noArticles', 'No articles yet') }}
      </h2>
      <p class="text-gray-500">
        {{ t('blog.noArticlesDesc', 'Check back later for new content.') }}
      </p>
    </div>

    <!-- Pagination -->
    <div v-if="meta && meta.totalPages > 1" class="flex justify-center mt-8">
      <UPagination
        v-model="currentPage"
        :total="meta.total"
        :items-per-page="meta.limit"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()

useSeoMeta({
  title: () => t('blog.title', 'Blog'),
  description: () => t('blog.metaDescription', 'Read our latest articles and news'),
})

interface ArticleItem {
  id: number
  title: string
  description: string | null
  slug: string
  image: string | null
  topic: string | null
  createdAt: string
}

const currentPage = ref(1)

const queryParams = computed(() => ({
  page: currentPage.value,
  limit: 9,
}))

const { data: articlesData, pending } = await useApi<ArticleItem[]>('/api/cms/articles', {
  query: queryParams,
  watch: [queryParams],
})

const articles = computed(() => articlesData.value?.data || [])
const meta = computed(() => (articlesData.value as any)?.meta || null)

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString()
}
</script>
