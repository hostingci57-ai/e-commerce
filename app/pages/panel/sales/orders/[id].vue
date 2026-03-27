<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">{{ t('panel.orders.detail', 'Order Detail') }} #{{ orderId }}</h2>
      <UButton :label="t('panel.back', 'Back')" variant="outline" icon="i-heroicons-arrow-left" to="/panel/sales/orders" />
    </div>

    <div v-if="loadingOrder" class="flex justify-center py-12">
      <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <template v-else-if="order">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Order Info -->
        <UCard class="lg:col-span-2">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="font-semibold">{{ t('panel.orders.info', 'Order Information') }}</h3>
              <UBadge :color="getStatusColor(order.statusName)" variant="subtle" :label="order.statusName || '-'" size="lg" />
            </div>
          </template>

          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-gray-500">{{ t('panel.orders.customer', 'Customer') }}</span>
              <p class="font-medium">{{ order.firstName }} {{ order.lastName }}</p>
            </div>
            <div>
              <span class="text-gray-500">{{ t('panel.orders.email', 'Email') }}</span>
              <p class="font-medium">{{ order.email }}</p>
            </div>
            <div>
              <span class="text-gray-500">{{ t('panel.orders.phone', 'Phone') }}</span>
              <p class="font-medium">{{ order.phone || '-' }}</p>
            </div>
            <div>
              <span class="text-gray-500">{{ t('panel.orders.date', 'Date') }}</span>
              <p class="font-medium">{{ formatDate(order.createdAt) }}</p>
            </div>
            <div>
              <span class="text-gray-500">{{ t('panel.orders.paymentMethod', 'Payment Method') }}</span>
              <p class="font-medium">{{ order.paymentMethod || '-' }}</p>
            </div>
            <div>
              <span class="text-gray-500">{{ t('panel.orders.shippingMethod', 'Shipping Method') }}</span>
              <p class="font-medium">{{ order.shippingMethod || '-' }}</p>
            </div>
          </div>

          <div v-if="order.comment" class="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <span class="text-sm text-gray-500">{{ t('panel.orders.comment', 'Comment') }}</span>
            <p class="text-sm mt-1">{{ order.comment }}</p>
          </div>
        </UCard>

        <!-- Status Update -->
        <UCard>
          <template #header>
            <h3 class="font-semibold">{{ t('panel.orders.updateStatus', 'Update Status') }}</h3>
          </template>
          <div class="space-y-4">
            <UFormField :label="t('panel.orders.status', 'Status')">
              <USelect v-model="newStatusId" :items="statusOptions" class="w-full" />
            </UFormField>
            <UFormField :label="t('panel.orders.statusComment', 'Comment')">
              <UTextarea v-model="statusComment" :rows="3" class="w-full" />
            </UFormField>
            <UButton
              :label="t('panel.orders.updateStatusBtn', 'Update Status')"
              :loading="updatingStatus"
              block
              @click="updateOrderStatus"
            />
          </div>
        </UCard>
      </div>

      <!-- Addresses -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <UCard>
          <template #header>
            <h3 class="font-semibold">{{ t('panel.orders.paymentAddress', 'Payment Address') }}</h3>
          </template>
          <div class="text-sm space-y-1">
            <p>{{ order.paymentFirstName }} {{ order.paymentLastName }}</p>
            <p>{{ order.paymentAddress1 }}</p>
            <p>{{ order.paymentCity }} {{ order.paymentPostcode }}</p>
            <p>{{ order.paymentZone }}, {{ order.paymentCountry }}</p>
          </div>
        </UCard>
        <UCard>
          <template #header>
            <h3 class="font-semibold">{{ t('panel.orders.shippingAddress', 'Shipping Address') }}</h3>
          </template>
          <div class="text-sm space-y-1">
            <p>{{ order.shippingFirstName }} {{ order.shippingLastName }}</p>
            <p>{{ order.shippingAddress1 }}</p>
            <p>{{ order.shippingCity }} {{ order.shippingPostcode }}</p>
            <p>{{ order.shippingZone }}, {{ order.shippingCountry }}</p>
          </div>
        </UCard>
      </div>

      <!-- Order Products -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">{{ t('panel.orders.products', 'Products') }}</h3>
        </template>
        <UTable :data="orderProducts" :columns="productColumns">
          <template #price-cell="{ row }">{{ formatCurrency(row.original.price) }}</template>
          <template #total-cell="{ row }">{{ formatCurrency(row.original.total) }}</template>
        </UTable>
        <div class="mt-4 flex justify-end">
          <div class="w-64 space-y-2 text-sm">
            <div v-for="totalRow in orderTotals" :key="totalRow.code" class="flex justify-between" :class="totalRow.code === 'total' ? 'font-bold text-lg border-t pt-2' : ''">
              <span>{{ totalRow.title }}</span>
              <span>{{ formatCurrency(totalRow.value) }}</span>
            </div>
          </div>
        </div>
      </UCard>

      <!-- Order History -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">{{ t('panel.orders.history', 'Order History') }}</h3>
        </template>
        <div class="space-y-3">
          <div v-for="entry in orderHistory" :key="entry.id" class="flex items-start gap-3 text-sm">
            <div class="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
            <div>
              <div class="flex items-center gap-2">
                <UBadge :color="getStatusColor(entry.statusName)" variant="subtle" :label="entry.statusName" size="xs" />
                <span class="text-gray-400">{{ formatDate(entry.createdAt) }}</span>
              </div>
              <p v-if="entry.comment" class="text-gray-500 mt-1">{{ entry.comment }}</p>
            </div>
          </div>
          <p v-if="!orderHistory.length" class="text-gray-400 text-sm">{{ t('panel.orders.noHistory', 'No history yet') }}</p>
        </div>
      </UCard>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: ['auth', 'admin'] })

const { t } = useI18n()
const route = useRoute()
const orderId = route.params.id as string

const { data: orderData, pending: loadingOrder, refresh } = await useApi<any>(`/api/panel/sales/orders/${orderId}`)

const order = computed(() => orderData.value?.data?.order || null)
const orderProducts = computed(() => orderData.value?.data?.products || [])
const orderTotals = computed(() => orderData.value?.data?.totals || [])
const orderHistory = computed(() => orderData.value?.data?.history || [])

// Fetch available statuses
const { data: statusData } = await useApi<any>('/api/panel/localisation/statuses/list')
const statusOptions = computed(() => {
  const items = statusData.value?.data || []
  return items.map((s: any) => ({ label: s.name, value: s.id }))
})

const newStatusId = ref<number | null>(null)
const statusComment = ref('')
const updatingStatus = ref(false)

watch(order, (o) => {
  if (o) newStatusId.value = o.orderStatusId
}, { immediate: true })

const productColumns = [
  { accessorKey: 'name', header: t('panel.orders.productName', 'Product') },
  { accessorKey: 'model', header: t('panel.orders.model', 'Model') },
  { accessorKey: 'quantity', header: t('panel.orders.qty', 'Qty') },
  { accessorKey: 'price', header: t('panel.orders.unitPrice', 'Unit Price') },
  { accessorKey: 'total', header: t('panel.orders.total', 'Total') },
]

async function updateOrderStatus() {
  if (!newStatusId.value) return
  updatingStatus.value = true
  try {
    await $fetch(`/api/panel/sales/orders/${orderId}/status`, {
      method: 'POST',
      body: { orderStatusId: newStatusId.value, comment: statusComment.value },
    })
    statusComment.value = ''
    refresh()
  } catch (err) { console.error(err) } finally { updatingStatus.value = false }
}

function getStatusColor(status: string): 'success' | 'warning' | 'error' | 'info' | 'neutral' {
  const colors: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
    completed: 'success', processing: 'info', pending: 'warning', cancelled: 'error', shipped: 'info',
  }
  return colors[status?.toLowerCase()] || 'neutral'
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value || 0)
}

function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('tr-TR', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date))
}
</script>
