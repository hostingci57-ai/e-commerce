<template>
  <div class="space-y-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <h2 class="text-xl font-bold">{{ t('panel.attributes.title', 'Attributes') }}</h2>
    </div>

    <UTabs :items="tabItems" class="w-full">
      <!-- Attributes Tab -->
      <template #attributes>
        <UCard class="mt-4">
          <div class="flex flex-col sm:flex-row gap-3 mb-4">
            <UInput v-model="attrSearch" :placeholder="t('panel.attributes.search', 'Search attributes...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
            <UButton :label="t('panel.attributes.add', 'Add Attribute')" icon="i-heroicons-plus" size="sm" @click="openAttrModal()" />
          </div>

          <UTable :data="attributes" :columns="attrColumns" :loading="attrLoading">
            <template #groupName-cell="{ row }">
              {{ row.original.groupName || '-' }}
            </template>
            <template #actions-cell="{ row }">
              <div class="flex items-center gap-1">
                <UButton icon="i-heroicons-pencil-square" variant="ghost" size="sm" @click="openAttrModal(row.original)" />
                <UButton icon="i-heroicons-trash" variant="ghost" color="error" size="sm" @click="deleteAttr(row.original.id)" />
              </div>
            </template>
          </UTable>
        </UCard>
      </template>

      <!-- Attribute Groups Tab -->
      <template #groups>
        <UCard class="mt-4">
          <div class="flex flex-col sm:flex-row gap-3 mb-4">
            <UInput v-model="groupSearch" :placeholder="t('panel.attributes.searchGroups', 'Search groups...')" icon="i-heroicons-magnifying-glass" class="flex-1" />
            <UButton :label="t('panel.attributes.addGroup', 'Add Group')" icon="i-heroicons-plus" size="sm" @click="openGroupModal()" />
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

    <!-- Attribute Modal -->
    <UModal v-model:open="attrModalOpen">
      <template #header>
        <h3 class="font-semibold">{{ editingAttr ? t('panel.attributes.edit', 'Edit Attribute') : t('panel.attributes.add', 'Add Attribute') }}</h3>
      </template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.attributes.group', 'Attribute Group')">
            <USelect v-model="attrForm.attributeGroupId" :items="groupOptions" class="w-full" />
          </UFormField>
          <UFormField :label="t('panel.attributes.sortOrder', 'Sort Order')">
            <UInput v-model.number="attrForm.sortOrder" type="number" class="w-full" />
          </UFormField>
          <div v-for="lang in languages" :key="lang.code" class="space-y-2">
            <h4 class="text-sm font-medium text-gray-500">{{ lang.nativeName || lang.name }}</h4>
            <UFormField :label="t('panel.attributes.name', 'Name')">
              <UInput v-model="attrForm.descriptions[lang.code].name" class="w-full" />
            </UFormField>
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton :label="t('panel.cancel', 'Cancel')" variant="outline" @click="attrModalOpen = false" />
          <UButton :label="t('panel.save', 'Save')" :loading="attrSaving" @click="saveAttr" />
        </div>
      </template>
    </UModal>

    <!-- Group Modal -->
    <UModal v-model:open="groupModalOpen">
      <template #header>
        <h3 class="font-semibold">{{ editingGroup ? t('panel.attributes.editGroup', 'Edit Group') : t('panel.attributes.addGroup', 'Add Group') }}</h3>
      </template>
      <template #body>
        <div class="space-y-4">
          <UFormField :label="t('panel.attributes.sortOrder', 'Sort Order')">
            <UInput v-model.number="groupForm.sortOrder" type="number" class="w-full" />
          </UFormField>
          <div v-for="lang in languages" :key="lang.code" class="space-y-2">
            <h4 class="text-sm font-medium text-gray-500">{{ lang.nativeName || lang.name }}</h4>
            <UFormField :label="t('panel.attributes.name', 'Name')">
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
definePageMeta({ layout: 'panel', middleware: ['admin'] })

const { t } = useI18n()
const { locales } = useLanguages()
const languages = computed(() => locales.value || [])

const tabItems = [
  { label: t('panel.attributes.attributes', 'Attributes'), value: 'attributes', slot: 'attributes' },
  { label: t('panel.attributes.groups', 'Attribute Groups'), value: 'groups', slot: 'groups' },
]

// ── Attributes ──
const attrSearch = ref('')
const { data: attrData, pending: attrLoading, refresh: refreshAttrs } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams()
    if (attrSearch.value) params.set('search', attrSearch.value)
    return `/api/catalog/attributes?${params.toString()}`
  }),
)
const attributes = computed(() => attrData.value?.data || [])

const attrColumns = [
  { accessorKey: 'name', header: t('panel.attributes.name', 'Name') },
  { accessorKey: 'groupName', header: t('panel.attributes.group', 'Group') },
  { accessorKey: 'sortOrder', header: t('panel.sortOrder', 'Sort Order') },
  { accessorKey: 'actions', header: '' },
]

// ── Groups ──
const groupSearch = ref('')
const { data: groupData, pending: groupLoading, refresh: refreshGroups } = await useApi<any>(
  computed(() => {
    const params = new URLSearchParams()
    if (groupSearch.value) params.set('search', groupSearch.value)
    return `/api/catalog/attributes/groups?${params.toString()}`
  }),
)
const groups = computed(() => groupData.value?.data || [])

const groupColumns = [
  { accessorKey: 'name', header: t('panel.attributes.name', 'Name') },
  { accessorKey: 'sortOrder', header: t('panel.sortOrder', 'Sort Order') },
  { accessorKey: 'actions', header: '' },
]

const groupOptions = computed(() => {
  return [
    { label: t('panel.none', '-- None --'), value: 0 },
    ...groups.value.map((g: any) => ({ label: g.name, value: g.id })),
  ]
})

// ── Attribute Modal ──
const attrModalOpen = ref(false)
const editingAttr = ref<any>(null)
const attrSaving = ref(false)

const createAttrDescriptions = () => {
  const d: Record<string, { name: string }> = {}
  if (!languages.value?.length) return d
  for (const l of languages.value) d[l.code] = { name: '' }
  return d
}

const attrForm = reactive({
  attributeGroupId: null as number | null,
  sortOrder: 0,
  descriptions: createAttrDescriptions(),
})

function openAttrModal(item?: any) {
  editingAttr.value = item || null
  attrForm.attributeGroupId = item?.attributeGroupId || null
  attrForm.sortOrder = item?.sortOrder || 0
  attrForm.descriptions = createAttrDescriptions()
  if (item?.descriptions) {
    for (const desc of item.descriptions) {
      const lang = languages.value.find(l => l.id === desc.languageId)
      if (lang) attrForm.descriptions[lang.code] = { name: desc.name || '' }
    }
  }
  attrModalOpen.value = true
}

async function saveAttr() {
  attrSaving.value = true
  try {
    const url = editingAttr.value
      ? `/api/catalog/attributes/${editingAttr.value.id}`
      : '/api/catalog/attributes'
    await $fetch(url, { method: editingAttr.value ? 'PUT' : 'POST', body: attrForm })
    attrModalOpen.value = false
    refreshAttrs()
  } catch (err) { console.error('Save failed:', err) } finally { attrSaving.value = false }
}

async function deleteAttr(id: number) {
  try {
    await $fetch(`/api/catalog/attributes/${id}`, { method: 'DELETE' })
    refreshAttrs()
  } catch (err) { console.error('Delete failed:', err) }
}

// ── Group Modal ──
const groupModalOpen = ref(false)
const editingGroup = ref<any>(null)
const groupSaving = ref(false)

const createGroupDescriptions = () => {
  const d: Record<string, { name: string }> = {}
  if (!languages.value?.length) return d
  for (const l of languages.value) d[l.code] = { name: '' }
  return d
}

const groupForm = reactive({
  sortOrder: 0,
  descriptions: createGroupDescriptions(),
})

function openGroupModal(item?: any) {
  editingGroup.value = item || null
  groupForm.sortOrder = item?.sortOrder || 0
  groupForm.descriptions = createGroupDescriptions()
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
    const url = editingGroup.value
      ? `/api/catalog/attributes/groups/${editingGroup.value.id}`
      : '/api/catalog/attributes/groups'
    await $fetch(url, { method: editingGroup.value ? 'PUT' : 'POST', body: groupForm })
    groupModalOpen.value = false
    refreshGroups()
  } catch (err) { console.error('Save failed:', err) } finally { groupSaving.value = false }
}

async function deleteGroup(id: number) {
  try {
    await $fetch(`/api/catalog/attributes/groups/${id}`, { method: 'DELETE' })
    refreshGroups()
  } catch (err) { console.error('Delete failed:', err) }
}
</script>
