<template>
  <ul :class="depth === 0 ? 'space-y-1' : 'pl-4 space-y-0.5 mt-0.5'">
    <li v-for="cat in categories" :key="cat.id">
      <div class="flex items-center">
        <!-- Expand/collapse toggle for categories with children -->
        <UButton
          v-if="cat.children && cat.children.length > 0"
          :icon="expandedIds.has(cat.id) ? 'i-heroicons-chevron-down' : 'i-heroicons-chevron-right'"
          variant="ghost"
          color="neutral"
          size="xs"
          class="shrink-0"
          @click="toggleExpand(cat.id)"
        />
        <span v-else class="w-7 shrink-0" />

        <!-- Category link -->
        <NuxtLink
          :to="localePath(`/category/${cat.slug}`)"
          class="flex-1 py-1.5 px-2 rounded-md text-sm transition-colors truncate"
          :class="cat.id === activeId
            ? 'text-primary font-medium bg-primary/5'
            : 'text-gray-700 dark:text-gray-300 hover:text-primary hover:bg-gray-50 dark:hover:bg-gray-800'"
        >
          {{ cat.name }}
        </NuxtLink>

        <!-- Product count -->
        <span v-if="cat.productCount !== undefined" class="text-xs text-gray-400 shrink-0 mr-2">
          ({{ cat.productCount }})
        </span>
      </div>

      <!-- Recursive children -->
      <CategoryTree
        v-if="cat.children && cat.children.length > 0 && expandedIds.has(cat.id)"
        :categories="cat.children"
        :active-id="activeId"
        :depth="depth + 1"
        :default-expanded-ids="defaultExpandedIds"
        @select="(id: number) => emit('select', id)"
      />
    </li>
  </ul>
</template>

<script setup lang="ts">
interface CategoryNode {
  id: number
  name: string
  slug: string
  image?: string | null
  productCount?: number
  children?: CategoryNode[]
}

const props = withDefaults(defineProps<{
  categories: CategoryNode[]
  activeId?: number
  depth?: number
  defaultExpandedIds?: number[]
}>(), {
  depth: 0,
  defaultExpandedIds: () => [],
})

const emit = defineEmits<{
  select: [id: number]
}>()

const { localePath } = useI18n()

// Track expanded categories
const expandedIds = ref<Set<number>>(new Set(props.defaultExpandedIds))

// Auto-expand parent of active category
function findParentIds(categories: CategoryNode[], targetId: number, parents: number[] = []): number[] | null {
  for (const cat of categories) {
    if (cat.id === targetId) return parents
    if (cat.children) {
      const found = findParentIds(cat.children, targetId, [...parents, cat.id])
      if (found) return found
    }
  }
  return null
}

watch(
  () => props.activeId,
  (id) => {
    if (!id) return
    const parentIds = findParentIds(props.categories, id)
    if (parentIds) {
      parentIds.forEach(pid => expandedIds.value.add(pid))
    }
  },
  { immediate: true },
)

function toggleExpand(id: number) {
  if (expandedIds.value.has(id)) {
    expandedIds.value.delete(id)
  } else {
    expandedIds.value.add(id)
  }
}
</script>
