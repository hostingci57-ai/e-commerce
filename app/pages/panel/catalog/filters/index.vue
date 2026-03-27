<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.filters.title', 'Filters') }}</h2>
    </div>

    <UTabs :items="tabItems" class="w-full">
      <!-- Filters Tab -->
      <template #filters>
        <UCard class="mt-4">
          <div class="flex flex-col sm:flex-row gap-3 mb-4">
            <UInput v-model="filterSearch" :placeholder="t('panel.filters.search', 'Search filters...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
            <UButton :label="t('panel.filters.add', 'Add Filter')" icon="i-heroicons-plus" size="sm" @click="openFilterModal()" />
          </div>

          <UTable :data="filters" :columns="filterColumns" :loading="filterLoading">
            <template #groupName-cell="{ row }">{{ row.original.groupName || '-' }}</template>
            <template #actions-cell="{ row }">
              <div class="flex items-center gap-1">
                <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" @click="openFilterModal(row.original)" />
                <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteFilter(row.original.id)" />
              </div>
            </template>
          </UTable>
        </UCard>
      </template>

      <!-- Filter Groups Tab -->
      <template #groups>
        <UCard class="mt-4">
          <div class="flex flex-col sm:flex-row gap-3 mb-4">
            <UInput v-model="groupSearch" :placeholder="t('panel.filters.searchGroups', 'Search groups...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
            <UButton :label="t('panel.filters.addGroup', 'Add Group')" icon="i-heroicons-plus" size="sm" @click="openGroupModal()" />
          </div>

          <UTable :data="groups" :columns="groupColumns" :loading="groupLoading">
            <template #actions-cell="{ row }">
              <div class="flex items-center gap-1">
                <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" @click="openGroupModal(row.original)" />
                <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteGroup(row.original.id)" />
              </div>
            </template>
          </UTable>
        </UCard>
      </template>
    </UTabs>

    <!-- Filter Modal -->
    <UModal v-model:open="filterModalOpen">
      <template #header>
        <h3 class="font-semibold">{{ editingFilter ? t('panel.filters.edit', 'Edit Filter') : t('panel.filters.add', 'Add Filter') }}</h3>
      </template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.filters.group', 'Filter Group')">
            <USelect v-model="filterForm.filterGroupId" :items="groupOptions" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.filters.sortOrder', 'Sort Order')">
            <UInput v-model.number="filterForm.sortOrder" type="number" class="w-full" />
          </UFormField>
          <div v-for="lang in languages" :key="lang.code">
            <h4 class="text-sm font-medium text-gray-500 mb-1">{{ lang.nativeName || lang.name }}</h4>
            <UFormField :label="t('panel.filters.name', 'Name')">
              <UInput v-model="filterForm.descriptions[lang.code].name" class="w-full" />
            </UFormField>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" @click="filterModalOpen = false" />
          <UButton :label="t('panel.save', 'Save')" :loading="filterSaving" @click="saveFilter" />
        </div>
      </template>
    </UModal>

    <!-- Group Modal -->
    <UModal v-model:open="groupModalOpen">
      <template #header>
        <h3 class="font-semibold">{{ editingGroup ? t('panel.filters.editGroup', 'Edit Group') : t('panel.filters.addGroup', 'Add Group') }}</h3>
      </template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.filters.sortOrder', 'Sort Order')">
            <UInput v-model.number="groupForm.sortOrder" type="number" class="w-full" />
          </UFormField>
          <div v-for="lang in languages" :key="lang.code">
            <h4 class="text-sm font-medium text-gray-500 mb-1">{{ lang.nativeName || lang.name }}</h4>
            <UFormField :label="t('panel.filters.name', 'Name')">
              <UInput v-model="groupForm.descriptions[lang.code].name" class="w-full" />
            </UFormField>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" @click="groupModalOpen = false" />
          <UButton :label="t('panel.save', 'Save')" :loading="groupSaving" @click="saveGroup" />
        </div>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const { locales } = useLanguages()
const languages = computed(() => locales.value || [])

const tabItems = [
  { label: t('panel.filters.filters', 'Filters'), value: 'filters', slot: 'filters' },
  { label: t('panel.filters.groups', 'Filter Groups'), value: 'groups', slot: 'groups' },
]

const createDescriptions = () => {
  const d: Record<string, { name: string }> = {}
  for (const l of languages.value) d[l.code] = { name: '' }
  return d
}

// ── Filters ──
const filterSearch = ref('')
const { data: filterData, pending: filterLoading, refresh: refreshFilters } = await useApi<any>(
  computed(() => `/api/panel/catalog/filters?search=${filterSearch.value}`),
)
const filters = computed(() => filterData.value?.data || [])

const filterColumns = [
  { accessorKey: 'name', header: t('panel.filters.name', 'Name') },
  { accessorKey: 'groupName', header: t('panel.filters.group', 'Group') },
  { accessorKey: 'sortOrder', header: t('panel.sortOrder', 'Sort Order') },
  { accessorKey: 'actions', header: '' },
]

// ── Groups ──
const groupSearch = ref('')
const { data: groupData, pending: groupLoading, refresh: refreshGroups } = await useApi<any>(
  computed(() => `/api/panel/catalog/filters/groups?search=${groupSearch.value}`),
)
const groups = computed(() => groupData.value?.data || [])

const groupColumns = [
  { accessorKey: 'name', header: t('panel.filters.name', 'Name') },
  { accessorKey: 'sortOrder', header: t('panel.sortOrder', 'Sort Order') },
  { accessorKey: 'actions', header: '' },
]

const groupOptions = computed(() => [
  { label: t('panel.none', '-- None --'), value: null },
  ...groups.value.map((g: any) => ({ label: g.name, value: g.id })),
])

// Filter Modal
const filterModalOpen = ref(false)
const editingFilter = ref<any>(null)
const filterSaving = ref(false)
const filterForm = reactive({ filterGroupId: null as number | null, sortOrder: 0, descriptions: createDescriptions() })

function openFilterModal(item?: any) {
  editingFilter.value = item || null
  filterForm.filterGroupId = item?.filterGroupId || null
  filterForm.sortOrder = item?.sortOrder || 0
  filterForm.descriptions = createDescriptions()
  if (item?.descriptions) {
    for (const desc of item.descriptions) {
      const lang = languages.value.find(l => l.id === desc.languageId)
      if (lang) filterForm.descriptions[lang.code] = { name: desc.name || '' }
    }
  }
  filterModalOpen.value = true
}

async function saveFilter() {
  filterSaving.value = true
  try {
    const url = editingFilter.value ? `/api/panel/catalog/filters/${editingFilter.value.id}` : '/api/panel/catalog/filters'
    await $fetch(url, { method: editingFilter.value ? 'PUT' : 'POST', body: filterForm })
    filterModalOpen.value = false
    refreshFilters()
  } catch (err) { console.error(err) } finally { filterSaving.value = false }
}

async function deleteFilter(id: number) {
  try { await $fetch(`/api/panel/catalog/filters/${id}`, { method: 'DELETE' }); refreshFilters() } catch (err) { console.error(err) }
}

// Group Modal
const groupModalOpen = ref(false)
const editingGroup = ref<any>(null)
const groupSaving = ref(false)
const groupForm = reactive({ sortOrder: 0, descriptions: createDescriptions() })

function openGroupModal(item?: any) {
  editingGroup.value = item || null
  groupForm.sortOrder = item?.sortOrder || 0
  groupForm.descriptions = createDescriptions()
  if (item?.descriptions) {
    for (const desc of item.descriptions) {
      const lang = languages.value.find(l => l.id === desc.languageId)
      if (lang) groupForm.descriptions[lang.code] = { name: desc.name || '' }
    }
  }
  groupModalOpen.value = true
}

async function saveGroup() {
  groupSaving.value = true
  try {
    const url = editingGroup.value ? `/api/panel/catalog/filters/groups/${editingGroup.value.id}` : '/api/panel/catalog/filters/groups'
    await $fetch(url, { method: editingGroup.value ? 'PUT' : 'POST', body: groupForm })
    groupModalOpen.value = false
    refreshGroups()
  } catch (err) { console.error(err) } finally { groupSaving.value = false }
}

async function deleteGroup(id: number) {
  try { await $fetch(`/api/panel/catalog/filters/groups/${id}`, { method: 'DELETE' }); refreshGroups() } catch (err) { console.error(err) }
}
</script>
