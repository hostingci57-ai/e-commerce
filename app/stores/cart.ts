import type { CartItem } from '~~/shared/types/entities'

/** Extended cart item with product details for display */
interface CartItemDisplay extends CartItem {
  name?: string
  image?: string
  price?: number
  slug?: string
}

export const useCartStore = defineStore('cart', () => {
  // ── State ──
  const items = ref<CartItemDisplay[]>([])
  const loading = ref(false)

  // ── Computed ──
  const totalItems = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0),
  )

  const subtotal = computed(() =>
    items.value.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0),
  )

  const isEmpty = computed(() => items.value.length === 0)

  // ── Actions ──

  /** Fetch cart from API */
  async function fetchCart() {
    loading.value = true
    try {
      const res = await $fetch<{ success: boolean; data: CartItemDisplay[] }>('/api/cart')
      if (res.success) {
        items.value = res.data
      }
    } catch (err) {
      console.error('[cart] Failed to fetch:', err)
    } finally {
      loading.value = false
    }
  }

  /** Add item to cart */
  async function addItem(productId: number, quantity: number = 1, options: any[] = []) {
    loading.value = true
    try {
      const res = await $fetch<{ success: boolean; data: CartItemDisplay[] }>('/api/cart/add', {
        method: 'POST',
        body: { productId, quantity, options },
      })
      if (res.success) {
        items.value = res.data
      }
    } catch (err) {
      console.error('[cart] Failed to add item:', err)
    } finally {
      loading.value = false
    }
  }

  /** Update item quantity */
  async function updateQuantity(itemId: number, quantity: number) {
    if (quantity < 1) {
      return removeItem(itemId)
    }

    loading.value = true
    try {
      const res = await $fetch<{ success: boolean; data: CartItemDisplay[] }>('/api/cart/update', {
        method: 'PUT',
        body: { itemId, quantity },
      })
      if (res.success) {
        items.value = res.data
      }
    } catch (err) {
      console.error('[cart] Failed to update quantity:', err)
    } finally {
      loading.value = false
    }
  }

  /** Remove item from cart */
  async function removeItem(itemId: number) {
    loading.value = true
    try {
      const res = await $fetch<{ success: boolean; data: CartItemDisplay[] }>('/api/cart/remove', {
        method: 'DELETE',
        body: { itemId },
      })
      if (res.success) {
        items.value = res.data
      }
    } catch (err) {
      console.error('[cart] Failed to remove item:', err)
    } finally {
      loading.value = false
    }
  }

  /** Clear entire cart */
  async function clearCart() {
    loading.value = true
    try {
      // Remove all items one by one or just refetch empty
      for (const item of items.value) {
        await $fetch('/api/cart/remove', {
          method: 'DELETE',
          body: { itemId: item.id },
        })
      }
      items.value = []
    } catch (err) {
      console.error('[cart] Failed to clear:', err)
    } finally {
      loading.value = false
    }
  }

  return {
    // State
    items,
    loading,
    // Computed
    totalItems,
    subtotal,
    isEmpty,
    // Actions
    fetchCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  }
})
