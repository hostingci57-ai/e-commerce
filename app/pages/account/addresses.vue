<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Breadcrumb -->
    <nav class="mb-6 text-sm text-gray-500">
      <ol class="flex items-center gap-1.5">
        <li><NuxtLink :to="localePath('/account')" class="hover:text-primary-600">{{ t('account.title', 'My Account') }}</NuxtLink></li>
        <li>/</li>
        <li class="text-gray-900 dark:text-white font-medium">{{ t('addresses.title', 'Addresses') }}</li>
      </ol>
    </nav>

    <div class="flex items-center justify-between mb-8">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
        {{ t('addresses.title', 'My Addresses') }}
      </h1>
      <UButton icon="i-heroicons-plus" @click="openAddressForm()">
        {{ t('addresses.addNew', 'Add Address') }}
      </UButton>
    </div>

    <!-- Loading -->
    <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="i in 3" :key="i" class="animate-pulse bg-gray-100 dark:bg-gray-900 rounded-xl h-40" />
    </div>

    <!-- Addresses grid -->
    <div v-else-if="addresses.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="addr in addresses"
        :key="addr.id"
        class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 relative"
      >
        <UBadge v-if="addr.isDefault" color="primary" variant="subtle" size="xs" class="absolute top-3 right-3">
          {{ t('addresses.default', 'Default') }}
        </UBadge>

        <div class="pr-16">
          <p class="font-medium text-gray-900 dark:text-white">
            {{ addr.firstName }} {{ addr.lastName }}
          </p>
          <p v-if="addr.company" class="text-sm text-gray-500">{{ addr.company }}</p>
          <p class="text-sm text-gray-500 mt-1">{{ addr.address1 }}</p>
          <p v-if="addr.address2" class="text-sm text-gray-500">{{ addr.address2 }}</p>
          <p class="text-sm text-gray-500">{{ addr.city }}, {{ addr.postcode }}</p>
        </div>

        <div class="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
          <UButton
            variant="ghost"
            size="xs"
            icon="i-heroicons-pencil"
            @click="openAddressForm(addr)"
          >
            {{ t('common.edit', 'Edit') }}
          </UButton>
          <UButton
            variant="ghost"
            color="error"
            size="xs"
            icon="i-heroicons-trash"
            :disabled="addr.isDefault"
            @click="handleDelete(addr.id)"
          >
            {{ t('common.delete', 'Delete') }}
          </UButton>
          <UButton
            v-if="!addr.isDefault"
            variant="ghost"
            size="xs"
            @click="handleSetDefault(addr.id)"
          >
            {{ t('addresses.setDefault', 'Set as Default') }}
          </UButton>
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-else class="text-center py-20">
      <UIcon name="i-heroicons-map-pin" class="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-2">
        {{ t('addresses.noAddresses', 'No addresses saved') }}
      </h2>
      <p class="text-gray-500 mb-6">
        {{ t('addresses.noAddressesDesc', 'Add a shipping address to speed up checkout.') }}
      </p>
      <UButton icon="i-heroicons-plus" @click="openAddressForm()">
        {{ t('addresses.addFirst', 'Add Your First Address') }}
      </UButton>
    </div>

    <!-- Address form modal -->
    <USlideover v-model:open="showForm" :title="editingAddress ? t('addresses.editAddress', 'Edit Address') : t('addresses.addAddress', 'Add Address')">
      <template #body>
        <UForm :state="form" class="space-y-4 p-4" @submit="handleSave">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UFormField :label="t('addresses.firstName', 'First Name')" name="firstName">
              <UInput v-model="form.firstName" class="w-full" />
            </UFormField>
            <UFormField :label="t('addresses.lastName', 'Last Name')" name="lastName">
              <UInput v-model="form.lastName" class="w-full" />
            </UFormField>
          </div>

          <UFormField :label="t('addresses.company', 'Company')" name="company">
            <UInput v-model="form.company" :placeholder="t('addresses.optional', 'Optional')" class="w-full" />
          </UFormField>

          <UFormField :label="t('addresses.address1', 'Address')" name="address1">
            <UInput v-model="form.address1" class="w-full" />
          </UFormField>

          <UFormField :label="t('addresses.address2', 'Address Line 2')" name="address2">
            <UInput v-model="form.address2" :placeholder="t('addresses.optional', 'Optional')" class="w-full" />
          </UFormField>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UFormField :label="t('addresses.city', 'City')" name="city">
              <UInput v-model="form.city" class="w-full" />
            </UFormField>
            <UFormField :label="t('addresses.postcode', 'Postcode')" name="postcode">
              <UInput v-model="form.postcode" class="w-full" />
            </UFormField>
          </div>

          <UFormField :label="t('addresses.country', 'Country')" name="countryId">
            <USelect
              v-model="form.countryId"
              :items="countries.map(c => ({ label: c.name, value: c.id }))"
              :placeholder="t('addresses.selectCountry', 'Select country')"
              class="w-full"
            />
          </UFormField>

          <div class="flex items-center gap-2">
            <input v-model="form.isDefault" type="checkbox" class="rounded">
            <label class="text-sm text-gray-600 dark:text-gray-400">{{ t('addresses.setAsDefault', 'Set as default address') }}</label>
          </div>

          <div class="flex gap-3 pt-4">
            <UButton type="submit" :loading="saving" class="flex-1">
              {{ t('common.save', 'Save') }}
            </UButton>
            <UButton variant="ghost" @click="showForm = false">
              {{ t('common.cancel', 'Cancel') }}
            </UButton>
          </div>
        </UForm>
      </template>
    </USlideover>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront', middleware: ['auth'] })

const { t, localePath } = useI18n()

useSeoMeta({
  title: () => t('addresses.title', 'My Addresses'),
})

interface AddressItem {
  id: number
  firstName: string
  lastName: string
  company: string | null
  address1: string
  address2: string | null
  city: string
  postcode: string | null
  countryId: number | null
  isDefault: boolean
}

interface CountryItem {
  id: number
  name: string
}

const { data: addrData, pending, refresh } = await useApi<AddressItem[]>('/api/account/addresses')
const addresses = computed(() => addrData.value?.data || [])

const { data: countryData } = await useApi<CountryItem[]>('/api/localisation/countries', { query: { status: true } })
const countries = computed(() => countryData.value?.data || [])

// Form
const showForm = ref(false)
const editingAddress = ref<AddressItem | null>(null)
const saving = ref(false)

const form = reactive({
  firstName: '',
  lastName: '',
  company: '',
  address1: '',
  address2: '',
  city: '',
  postcode: '',
  countryId: undefined as number | undefined,
  isDefault: false,
})

function openAddressForm(addr?: AddressItem) {
  if (addr) {
    editingAddress.value = addr
    form.firstName = addr.firstName
    form.lastName = addr.lastName
    form.company = addr.company || ''
    form.address1 = addr.address1
    form.address2 = addr.address2 || ''
    form.city = addr.city
    form.postcode = addr.postcode || ''
    form.countryId = addr.countryId || undefined
    form.isDefault = addr.isDefault
  } else {
    editingAddress.value = null
    form.firstName = ''
    form.lastName = ''
    form.company = ''
    form.address1 = ''
    form.address2 = ''
    form.city = ''
    form.postcode = ''
    form.countryId = undefined
    form.isDefault = false
  }
  showForm.value = true
}

async function handleSave() {
  saving.value = true
  try {
    if (editingAddress.value) {
      await $fetch(`/api/account/addresses/${editingAddress.value.id}`, {
        method: 'PUT',
        body: form,
      })
    } else {
      await $fetch('/api/account/addresses', {
        method: 'POST',
        body: form,
      })
    }
    showForm.value = false
    refresh()
  } catch (err) {
    console.error('[addresses] Save error:', err)
  } finally {
    saving.value = false
  }
}

async function handleDelete(id: number) {
  if (!confirm(t('addresses.confirmDelete', 'Are you sure you want to delete this address?'))) return
  try {
    await $fetch(`/api/account/addresses/${id}`, { method: 'DELETE' })
    refresh()
  } catch (err) {
    console.error('[addresses] Delete error:', err)
  }
}

async function handleSetDefault(id: number) {
  try {
    await $fetch(`/api/account/addresses/${id}`, {
      method: 'PUT',
      body: { isDefault: true },
    })
    refresh()
  } catch (err) {
    console.error('[addresses] Set default error:', err)
  }
}
</script>
