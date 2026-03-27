<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.customers.detail', 'Customer Detail') }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/customers" />
    </div>

    <div v-if="loadingCustomer" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <template v-else-if="customer">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Profile -->
        <UCard>
          <template #header><h3 class="font-semibold">{{ t('panel.customers.profile', 'Profile') }}</h3></template>
          <UForm :state="profileForm" @submit="saveProfile" class="space-y-4">
            <UFormField :label="t('panel.customers.firstName', 'First Name')">
              <UInput v-model="profileForm.firstName" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.customers.lastName', 'Last Name')">
              <UInput v-model="profileForm.lastName" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.customers.email', 'Email')">
              <UInput v-model="profileForm.email" type="email" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.customers.phone', 'Phone')">
              <UInput v-model="profileForm.phone" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.customers.group', 'Customer Group')">
              <USelect v-model="profileForm.customerGroupId" :items="groupOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.customers.newsletter', 'Newsletter')">
              <UToggle v-model="profileForm.newsletter" />
            </UFormField>
            <UFormField :label="t('panel.customers.status', 'Status')">
              <UToggle v-model="profileForm.status" />
            </UFormField>
            <UButton type="submit" :label="t('panel.save', 'Save')" :loading="savingProfile" block />
          </UForm>
        </UCard>

        <!-- Orders -->
        <UCard class="lg:col-span-2">
          <template #header>
            <h3 class="font-semibold">{{ t('panel.customers.orders', 'Orders') }} ({{ customerOrders.length }})</h3>
          </template>
          <UTable :data="customerOrders" :columns="orderColumns">
            <template #id-cell="{ row }">
              <NuxtLink :to="`/panel/sales/orders/${row.original.id}`" class="text-primary hover:underline">
                #{{ row.original.id }}
              </NuxtLink>
            </template>
            <template #total-cell="{ row }">{{ formatCurrency(row.original.total) }}</template>
            <template #status-cell="{ row }">
              <UBadge variant="subtle" :label="row.original.statusName || '-'" />
            </template>
            <template #createdAt-cell="{ row }">{{ formatDate(row.original.createdAt) }}</template>
          </UTable>
          <p v-if="!customerOrders.length" class="text-gray-400 text-sm text-center py-4">{{ t('panel.customers.noOrders', 'No orders yet') }}</p>
        </UCard>
      </div>

      <!-- Addresses -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">{{ t('panel.customers.addresses', 'Addresses') }}</h3>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="addr in customerAddresses"
            :key="addr.id"
            class="border rounded-lg p-4 text-sm space-y-1"
            :class="addr.isDefault ? 'border-primary bg-primary/5' : ''"
          >
            <div class="flex items-center justify-between">
              <span class="font-medium">{{ addr.firstName }} {{ addr.lastName }}</span>
              <UBadge v-if="addr.isDefault" variant="subtle" :label="t('panel.customers.default', 'Default')" size="xs" />
            </div>
            <p v-if="addr.company" class="text-gray-500">{{ addr.company }}</p>
            <p>{{ addr.address1 }}</p>
            <p v-if="addr.address2">{{ addr.address2 }}</p>
            <p>{{ addr.city }} {{ addr.postcode }}</p>
          </div>
          <p v-if="!customerAddresses.length" class="text-gray-400 text-sm col-span-full text-center py-4">
            {{ t('panel.customers.noAddresses', 'No addresses') }}
          </p>
        </div>
      </UCard>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const route = useRoute()
const customerId = route.params.id as string

const { data: customerData, pending: loadingCustomer, refresh } = await useApi<any>(`/api/panel/customers/${customerId}`)

const customer = computed(() => customerData.value?.data?.customer || null)
const customerOrders = computed(() => customerData.value?.data?.orders || [])
const customerAddresses = computed(() => customerData.value?.data?.addresses || [])

const { data: groupData } = await useApi<any>('/api/panel/customers/groups/list')
const groupOptions = computed(() => {
  const items = groupData.value?.data || []
  return [{ label: t('panel.none', '-- None --'), value: null }, ...items.map((g: any) => ({ label: g.name, value: g.id }))]
})

const profileForm = reactive({
  firstName: '', lastName: '', email: '', phone: '',
  customerGroupId: null as number | null, newsletter: false, status: true,
})

watch(customer, (c) => {
  if (c) {
    profileForm.firstName = c.firstName || ''
    profileForm.lastName = c.lastName || ''
    profileForm.email = c.email || ''
    profileForm.phone = c.phone || ''
    profileForm.customerGroupId = c.customerGroupId
    profileForm.newsletter = c.newsletter ?? false
    profileForm.status = c.status ?? true
  }
}, { immediate: true })

const savingProfile = ref(false)

async function saveProfile() {
  savingProfile.value = true
  try {
    await $fetch(`/api/panel/customers/${customerId}`, { method: 'PUT', body: profileForm })
    refresh()
  } catch (err) { console.error(err) } finally { savingProfile.value = false }
}

const orderColumns = [
  { accessorKey: 'id', header: '#' },
  { accessorKey: 'total', header: t('panel.orders.total', 'Total') },
  { accessorKey: 'status', header: t('panel.orders.status', 'Status') },
  { accessorKey: 'createdAt', header: t('panel.orders.date', 'Date') },
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value || 0)
}

function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
</script>
