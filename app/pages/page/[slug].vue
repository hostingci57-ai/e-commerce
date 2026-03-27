<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Loading -->
    <div v-if="pending" class="animate-pulse space-y-4">
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-10 w-1/2" />
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-full" />
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-full" />
      <div class="bg-gray-200 dark:bg-gray-800 rounded h-4 w-3/4" />
    </div>

    <!-- Page not found -->
    <div v-else-if="!page" class="text-center py-20">
      <UIcon name="i-heroicons-document-text" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        {{ t('cms.pageNotFound', 'Page Not Found') }}
      </h1>
      <p class="text-gray-500 mb-6">{{ t('cms.pageNotFoundDesc', 'The page you are looking for does not exist.') }}</p>
      <UButton :to="localePath('/')" variant="outline">
        {{ t('common.backToHome', 'Back to Home') }}
      </UButton>
    </div>

    <!-- Page content -->
    <template v-else>
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        {{ page.title }}
      </h1>

      <div class="prose dark:prose-invert max-w-none" v-html="page.content" />
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront' })

const { t, localePath } = useI18n()
const route = useRoute()
const slug = computed(() => route.params.slug as string)

interface PageDetail {
  id: number
  title: string
  content: string | null
  metaTitle: string | null
  metaDescription: string | null
}

const { data: pageData, pending } = await useApi<PageDetail>(`/api/cms/pages/${slug.value}`)
const page = computed(() => pageData.value?.data || null)

useSeoMeta({
  title: () => page.value?.metaTitle || page.value?.title || t('cms.page', 'Page'),
  description: () => page.value?.metaDescription || '',
})
</script>
