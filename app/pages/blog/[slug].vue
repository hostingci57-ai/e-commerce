<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Loading -->
    <div v-if="pending" class="animate-pulse space-y-4">
      <div class="bg-gray-200 dark:bg-gray-800 rounded-xl aspect-video" />
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-10 w-2/3" />
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-1/4" />
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-full" />
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-full" />
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-3/4" />
    </div>

    <!-- Article not found -->
    <div v-else-if="!article" class="text-center py-20">
      <UIcon name="i-heroicons-document-text" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        {{ t('blog.articleNotFound', 'Article Not Found') }}
      </h1>
      <p class="text-gray-500 mb-6">{{ t('blog.articleNotFoundDesc', 'The article you are looking for does not exist.') }}</p>
      <UButton :to="localePath('/blog')" variant="outline">
        {{ t('blog.backToBlog', 'Back to Blog') }}
      </UButton>
    </div>

    <!-- Article content -->
    <template v-else>
      <!-- Breadcrumb -->
      <nav class="mb-6 text-sm text-gray-500">
        <ol class="flex items-center gap-1.5 flex-wrap">
          <li><NuxtLink :to="localePath('/')" class="hover:text-primary-600">{{ t('nav.home', 'Home') }}</NuxtLink></li>
          <li>/</li>
          <li><NuxtLink :to="localePath('/blog')" class="hover:text-primary-600">{{ t('blog.title', 'Blog') }}</NuxtLink></li>
          <li>/</li>
          <li class="text-gray-900 dark:text-white font-medium line-clamp-1">{{ article.title }}</li>
        </ol>
      </nav>

      <!-- Featured image -->
      <div v-if="article.image" class="rounded-xl overflow-hidden mb-8 aspect-video bg-gray-100 dark:bg-gray-800">
        <img
          :src="article.image"
          :alt="article.title"
          class="w-full h-full object-cover"
        >
      </div>

      <!-- Meta -->
      <div class="flex items-center gap-4 mb-6">
        <UBadge v-if="article.topic" color="primary" variant="subtle">
          {{ article.topic }}
        </UBadge>
        <span class="flex items-center gap-1.5 text-sm text-gray-500">
          <UIcon name="i-heroicons-calendar" class="w-4 h-4" />
          {{ formatDate(article.createdAt) }}
        </span>
      </div>

      <!-- Title -->
      <h1 class="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-8 leading-tight">
        {{ article.title }}
      </h1>

      <!-- Content -->
      <div class="prose dark:prose-invert max-w-none" v-html="article.content" />

      <!-- Back to blog -->
      <div class="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
        <NuxtLink
          :to="localePath('/blog')"
          class="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
        >
          <UIcon name="i-heroicons-arrow-left" class="w-4 h-4" />
          {{ t('blog.backToBlog', 'Back to Blog') }}
        </NuxtLink>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()
const route = useRoute()
const slug = computed(() => route.params.slug as string)

interface ArticleDetail {
  id: number
  title: string
  content: string | null
  description: string | null
  image: string | null
  topic: string | null
  metaTitle: string | null
  metaDescription: string | null
  createdAt: string
}

const { data: articleData, pending } = await useApi<ArticleDetail>(`/api/cms/articles/${slug.value}`)
const article = computed(() => articleData.value?.data || null)

useSeoMeta({
  title: () => article.value?.metaTitle || article.value?.title || t('blog.article', 'Article'),
  description: () => article.value?.metaDescription || article.value?.description || '',
})

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
</script>
