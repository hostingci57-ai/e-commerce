<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-8">
      {{ t('checkout.title', 'Checkout') }}
    </h1>

    <!-- Steps indicator -->
    <div class="flex items-center justify-center mb-10">
      <div
        v-for="(stepItem, idx) in steps"
        :key="stepItem.key"
        class="flex items-center"
      >
        <div class="flex items-center gap-2">
          <div
            :class="[
              'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
              step > idx
                ? 'bg-primary-600 text-white'
                : step === idx
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-500',
            ]"
          >
            <UIcon v-if="step > idx" name="i-heroicons-check" class="w-4 h-4" />
            <span v-else>{{ idx + 1 }}</span>
          </div>
          <span
            :class="[
              'text-sm hidden sm:inline',
              step >= idx ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-400',
            ]"
          >
            {{ stepItem.label }}
          </span>
        </div>
        <div
          v-if="idx < steps.length - 1"
          :class="[
            'w-8 sm:w-16 h-0.5 mx-2',
            step > idx ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700',
          ]"
        />
      </div>
    </div>

    <div class="flex flex-col lg:flex-row gap-8">
      <!-- Main form area -->
      <div class="flex-1">
        <!-- Step 1: Address -->
        <div v-if="step === 0">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            {{ t('checkout.billingAddress', 'Billing Address') }}
          </h2>

          <!-- Saved addresses -->
          <div v-if="savedAddresses.length > 0" class="mb-6">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {{ t('checkout.savedAddresses', 'Use a saved address') }}
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                v-for="addr in savedAddresses"
                :key="addr.id"
                :class="[
                  'text-left p-3 border rounded-lg text-sm transition-colors',
                  selectedAddressId === addr.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-800 hover:border-gray-300',
                ]"
                @click="selectAddress(addr)"
              >
                <p class="font-medium">{{ addr.firstName }} {{ addr.lastName }}</p>
                <p class="text-gray-500">{{ addr.address1 }}, {{ addr.city }}</p>
              </button>
            </div>
          </div>

          <UForm :state="billingForm" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <UFormField :label="t('checkout.firstName', 'First Name')" name="firstName">
                <UInput v-model="billingForm.firstName" class="w-full" />
              </UFormField>
              <UFormField :label="t('checkout.lastName', 'Last Name')" name="lastName">
                <UInput v-model="billingForm.lastName" class="w-full" />
              </UFormField>
            </div>

            <UFormField :label="t('checkout.company', 'Company')" name="company">
              <UInput v-model="billingForm.company" class="w-full" />
            </UFormField>

            <UFormField :label="t('checkout.address', 'Address')" name="address1">
              <UInput v-model="billingForm.address1" class="w-full" />
            </UFormField>

            <UFormField :label="t('checkout.address2', 'Address Line 2')" name="address2">
              <UInput v-model="billingForm.address2" :placeholder="t('checkout.optional', 'Optional')" class="w-full" />
            </UFormField>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <UFormField :label="t('checkout.city', 'City')" name="city">
                <UInput v-model="billingForm.city" class="w-full" />
              </UFormField>
              <UFormField :label="t('checkout.postcode', 'Postcode')" name="postcode">
                <UInput v-model="billingForm.postcode" class="w-full" />
              </UFormField>
              <UFormField :label="t('checkout.country', 'Country')" name="country">
                <USelect
                  v-model="billingForm.countryId"
                  :items="countries.map(c => ({ label: c.name, value: c.id }))"
                  :placeholder="t('checkout.selectCountry', 'Select country')"
                  class="w-full"
                />
              </UFormField>
            </div>

            <!-- Same as billing -->
            <div class="mt-4">
              <label class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <input v-model="sameAsShipping" type="checkbox" class="rounded">
                {{ t('checkout.sameAsShipping', 'Shipping address same as billing') }}
              </label>
            </div>

            <!-- Shipping address (if different) -->
            <template v-if="!sameAsShipping">
              <h2 class="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-6">
                {{ t('checkout.shippingAddress', 'Shipping Address') }}
              </h2>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <UFormField :label="t('checkout.firstName', 'First Name')" name="shippingFirstName">
                  <UInput v-model="shippingForm.firstName" class="w-full" />
                </UFormField>
                <UFormField :label="t('checkout.lastName', 'Last Name')" name="shippingLastName">
                  <UInput v-model="shippingForm.lastName" class="w-full" />
                </UFormField>
              </div>

              <UFormField :label="t('checkout.address', 'Address')" name="shippingAddress1">
                <UInput v-model="shippingForm.address1" class="w-full" />
              </UFormField>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <UFormField :label="t('checkout.city', 'City')" name="shippingCity">
                  <UInput v-model="shippingForm.city" class="w-full" />
                </UFormField>
                <UFormField :label="t('checkout.postcode', 'Postcode')" name="shippingPostcode">
                  <UInput v-model="shippingForm.postcode" class="w-full" />
                </UFormField>
                <UFormField :label="t('checkout.country', 'Country')" name="shippingCountry">
                  <USelect
                    v-model="shippingForm.countryId"
                    :items="countries.map(c => ({ label: c.name, value: c.id }))"
                    :placeholder="t('checkout.selectCountry', 'Select country')"
                    class="w-full"
                  />
                </UFormField>
              </div>
            </template>
          </UForm>

          <div class="flex justify-end mt-6">
            <UButton size="lg" @click="nextStep">
              {{ t('checkout.continue', 'Continue') }}
            </UButton>
          </div>
        </div>

        <!-- Step 2: Shipping Method -->
        <div v-if="step === 1">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            {{ t('checkout.shippingMethod', 'Shipping Method') }}
          </h2>

          <div v-if="loadingShipping" class="animate-pulse space-y-3">
            <div v-for="i in 3" :key="i" class="bg-gray-100 dark:bg-gray-900 rounded-lg h-16" />
          </div>

          <div v-else class="space-y-3">
            <label
              v-for="method in shippingMethods"
              :key="method.code"
              :class="[
                'flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors',
                selectedShipping === method.code
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-800 hover:border-gray-300',
              ]"
            >
              <div class="flex items-center gap-3">
                <input
                  v-model="selectedShipping"
                  type="radio"
                  :value="method.code"
                  class="text-primary-600"
                >
                <div>
                  <p class="font-medium text-gray-900 dark:text-white text-sm">{{ method.title }}</p>
                  <p v-if="method.description" class="text-xs text-gray-500">{{ method.description }}</p>
                </div>
              </div>
              <span class="font-semibold text-gray-900 dark:text-white text-sm">
                {{ method.cost === 0 ? t('checkout.free', 'Free') : formatPrice(method.cost) }}
              </span>
            </label>
          </div>

          <div class="flex justify-between mt-6">
            <UButton variant="ghost" @click="step--">
              {{ t('checkout.back', 'Back') }}
            </UButton>
            <UButton size="lg" :disabled="!selectedShipping" @click="nextStep">
              {{ t('checkout.continue', 'Continue') }}
            </UButton>
          </div>
        </div>

        <!-- Step 3: Payment Method -->
        <div v-if="step === 2">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            {{ t('checkout.paymentMethod', 'Payment Method') }}
          </h2>

          <div v-if="loadingPayment" class="animate-pulse space-y-3">
            <div v-for="i in 3" :key="i" class="bg-gray-100 dark:bg-gray-900 rounded-lg h-16" />
          </div>

          <div v-else class="space-y-3">
            <label
              v-for="method in paymentMethods"
              :key="method.code"
              :class="[
                'flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-colors',
                selectedPayment === method.code
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-800 hover:border-gray-300',
              ]"
            >
              <input
                v-model="selectedPayment"
                type="radio"
                :value="method.code"
                class="text-primary-600"
              >
              <div>
                <p class="font-medium text-gray-900 dark:text-white text-sm">{{ method.title }}</p>
                <p v-if="method.description" class="text-xs text-gray-500">{{ method.description }}</p>
              </div>
            </label>
          </div>

          <!-- Order comment -->
          <div class="mt-6">
            <UFormField :label="t('checkout.orderComment', 'Order Comment')" name="comment">
              <UTextarea
                v-model="orderComment"
                :placeholder="t('checkout.commentPlaceholder', 'Any special instructions...')"
                :rows="3"
                class="w-full"
              />
            </UFormField>
          </div>

          <div class="flex justify-between mt-6">
            <UButton variant="ghost" @click="step--">
              {{ t('checkout.back', 'Back') }}
            </UButton>
            <UButton size="lg" :disabled="!selectedPayment" @click="nextStep">
              {{ t('checkout.continue', 'Continue') }}
            </UButton>
          </div>
        </div>

        <!-- Step 4: Review & Confirm -->
        <div v-if="step === 3">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            {{ t('checkout.reviewOrder', 'Review & Confirm') }}
          </h2>

          <!-- Addresses summary -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
              <h3 class="font-medium text-gray-900 dark:text-white mb-2 text-sm">
                {{ t('checkout.billingAddress', 'Billing Address') }}
              </h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">
                {{ billingForm.firstName }} {{ billingForm.lastName }}<br>
                {{ billingForm.address1 }}<br>
                {{ billingForm.city }}, {{ billingForm.postcode }}
              </p>
              <button class="text-xs text-primary-600 hover:underline mt-2" @click="step = 0">
                {{ t('common.edit', 'Edit') }}
              </button>
            </div>

            <div class="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
              <h3 class="font-medium text-gray-900 dark:text-white mb-2 text-sm">
                {{ t('checkout.shippingAddress', 'Shipping Address') }}
              </h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">
                <template v-if="sameAsShipping">
                  {{ billingForm.firstName }} {{ billingForm.lastName }}<br>
                  {{ billingForm.address1 }}<br>
                  {{ billingForm.city }}, {{ billingForm.postcode }}
                </template>
                <template v-else>
                  {{ shippingForm.firstName }} {{ shippingForm.lastName }}<br>
                  {{ shippingForm.address1 }}<br>
                  {{ shippingForm.city }}, {{ shippingForm.postcode }}
                </template>
              </p>
              <button class="text-xs text-primary-600 hover:underline mt-2" @click="step = 0">
                {{ t('common.edit', 'Edit') }}
              </button>
            </div>
          </div>

          <!-- Items -->
          <div class="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden mb-8">
            <table class="w-full">
              <tbody>
                <tr
                  v-for="item in cartStore.items"
                  :key="item.id"
                  class="border-b border-gray-100 dark:border-gray-800/50 last:border-0"
                >
                  <td class="p-3">
                    <div class="flex items-center gap-3">
                      <div class="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded overflow-hidden flex-shrink-0">
                        <img v-if="item.image" :src="item.image" :alt="item.name" class="w-full h-full object-cover">
                      </div>
                      <div>
                        <p class="text-sm font-medium text-gray-900 dark:text-white">{{ item.name }}</p>
                        <p class="text-xs text-gray-500">x{{ item.quantity }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="p-3 text-right text-sm font-medium text-gray-900 dark:text-white">
                    {{ formatPrice((item.price ?? 0) * item.quantity) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Error -->
          <div
            v-if="orderError"
            class="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400"
          >
            {{ orderError }}
          </div>

          <div class="flex justify-between">
            <UButton variant="ghost" @click="step--">
              {{ t('checkout.back', 'Back') }}
            </UButton>
            <UButton size="lg" :loading="placingOrder" @click="handlePlaceOrder">
              {{ t('checkout.placeOrder', 'Place Order') }}
            </UButton>
          </div>
        </div>
      </div>

      <!-- Order summary sidebar -->
      <div class="w-full lg:w-80">
        <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 sticky top-24">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {{ t('checkout.orderSummary', 'Order Summary') }}
          </h3>

          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-500">{{ t('checkout.subtotal', 'Subtotal') }} ({{ cartStore.totalItems }} {{ t('checkout.items', 'items') }})</span>
              <span class="text-gray-900 dark:text-white">{{ formatPrice(cartStore.subtotal) }}</span>
            </div>

            <div v-if="selectedShippingMethod" class="flex justify-between">
              <span class="text-gray-500">{{ t('checkout.shipping', 'Shipping') }}</span>
              <span class="text-gray-900 dark:text-white">
                {{ selectedShippingMethod.cost === 0 ? t('checkout.free', 'Free') : formatPrice(selectedShippingMethod.cost) }}
              </span>
            </div>

            <div class="border-t border-gray-200 dark:border-gray-800 pt-2 mt-2">
              <div class="flex justify-between font-semibold">
                <span class="text-gray-900 dark:text-white">{{ t('checkout.total', 'Total') }}</span>
                <span class="text-gray-900 dark:text-white text-lg">{{ formatPrice(orderTotal) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'storefront', middleware: ['auth'] })

const { t, localePath } = useI18n()
const cartStore = useCartStore()
const authStore = useAuthStore()
const router = useRouter()

useSeoMeta({
  title: () => t('checkout.title', 'Checkout'),
})

// Steps
const step = ref(0)
const steps = [
  { key: 'address', label: t('checkout.address', 'Address') },
  { key: 'shipping', label: t('checkout.shipping', 'Shipping') },
  { key: 'payment', label: t('checkout.payment', 'Payment') },
  { key: 'review', label: t('checkout.review', 'Review') },
]

// Address forms
const billingForm = reactive({
  firstName: authStore.customer?.firstName || '',
  lastName: authStore.customer?.lastName || '',
  company: '',
  address1: '',
  address2: '',
  city: '',
  postcode: '',
  countryId: undefined as number | undefined,
})

const shippingForm = reactive({
  firstName: '',
  lastName: '',
  address1: '',
  city: '',
  postcode: '',
  countryId: undefined as number | undefined,
})

const sameAsShipping = ref(true)
const selectedAddressId = ref<number | null>(null)

// Saved addresses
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
}

const { data: addressData } = await useApi<AddressItem[]>('/api/account/addresses')
const savedAddresses = computed(() => addressData.value?.data || [])

function selectAddress(addr: AddressItem) {
  selectedAddressId.value = addr.id
  billingForm.firstName = addr.firstName
  billingForm.lastName = addr.lastName
  billingForm.company = addr.company || ''
  billingForm.address1 = addr.address1
  billingForm.address2 = addr.address2 || ''
  billingForm.city = addr.city
  billingForm.postcode = addr.postcode || ''
  billingForm.countryId = addr.countryId || undefined
}

// Countries
interface CountryItem {
  id: number
  name: string
}

const { data: countryData } = await useApi<CountryItem[]>('/api/localisation/countries', {
  query: { status: true },
})
const countries = computed(() => countryData.value?.data || [])

// Shipping methods
interface ShippingMethod {
  code: string
  title: string
  description: string | null
  cost: number
}

const selectedShipping = ref('')
const shippingMethods = ref<ShippingMethod[]>([])
const loadingShipping = ref(false)

const selectedShippingMethod = computed(() =>
  shippingMethods.value.find(m => m.code === selectedShipping.value),
)

// Payment methods
interface PaymentMethod {
  code: string
  title: string
  description: string | null
}

const selectedPayment = ref('')
const paymentMethods = ref<PaymentMethod[]>([])
const loadingPayment = ref(false)

const orderComment = ref('')

// Order total
const orderTotal = computed(() => {
  let total = cartStore.subtotal
  if (selectedShippingMethod.value) {
    total += selectedShippingMethod.value.cost
  }
  return total
})

// Navigation
async function nextStep() {
  if (step.value === 0) {
    // Load shipping methods
    loadingShipping.value = true
    step.value = 1
    try {
      const res = await $fetch<{ success: boolean; data: ShippingMethod[] }>('/api/checkout/shipping-methods', {
        method: 'GET',
        params: {
          countryId: sameAsShipping.value ? billingForm.countryId : shippingForm.countryId,
        },
      })
      if (res.success) shippingMethods.value = res.data
    } catch (err) {
      console.error('[checkout] Shipping methods error:', err)
    } finally {
      loadingShipping.value = false
    }
  } else if (step.value === 1) {
    // Load payment methods
    loadingPayment.value = true
    step.value = 2
    try {
      const res = await $fetch<{ success: boolean; data: PaymentMethod[] }>('/api/checkout/payment-methods')
      if (res.success) paymentMethods.value = res.data
    } catch (err) {
      console.error('[checkout] Payment methods error:', err)
    } finally {
      loadingPayment.value = false
    }
  } else if (step.value === 2) {
    step.value = 3
  }
}

// Place order
const placingOrder = ref(false)
const orderError = ref<string | null>(null)

async function handlePlaceOrder() {
  placingOrder.value = true
  orderError.value = null
  try {
    const body = {
      billing: billingForm,
      shipping: sameAsShipping.value ? billingForm : shippingForm,
      shippingMethod: selectedShipping.value,
      paymentMethod: selectedPayment.value,
      comment: orderComment.value,
    }

    const res = await $fetch<{ success: boolean; data: { orderId: number }; message?: string }>('/api/checkout/confirm', {
      method: 'POST',
      body,
    })

    if (res.success && res.data) {
      cartStore.$reset()
      router.push(localePath(`/account/orders/${res.data.orderId}`))
    } else {
      orderError.value = res.message || t('checkout.orderError', 'Failed to place order')
    }
  } catch (err: any) {
    orderError.value = err?.data?.message || t('checkout.orderError', 'Failed to place order')
  } finally {
    placingOrder.value = false
  }
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)
}
</script>
