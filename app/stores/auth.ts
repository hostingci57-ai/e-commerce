import type { User, Customer } from '~~/shared/types/entities'
import { Role } from '~~/shared/types/roles'

interface AuthState {
  user: User | null
  customer: Customer | null
  loading: boolean
  error: string | null
}

export const useAuthStore = defineStore('auth', () => {
  // ── State ──
  const user = ref<User | null>(null)
  const customer = ref<Customer | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // ── Computed ──
  const isAuthenticated = computed(() => !!user.value || !!customer.value)
  const isAdmin = computed(() => !!user.value)
  const isSuperAdmin = computed(() => !!user.value?.isSuperAdmin)

  const userRole = computed<Role | null>(() => {
    if (!user.value) return null
    if (user.value.isSuperAdmin) return Role.SUPER_ADMIN
    return Role.ADMIN
  })

  const fullName = computed(() => {
    if (user.value) {
      return [user.value.firstName, user.value.lastName].filter(Boolean).join(' ') || user.value.username
    }
    if (customer.value) {
      return [customer.value.firstName, customer.value.lastName].filter(Boolean).join(' ')
    }
    return ''
  })

  // ── Actions ──

  /** Customer login */
  async function login(email: string, password: string) {
    loading.value = true
    error.value = null
    try {
      const res = await $fetch<{ success: boolean; data: Customer; message?: string }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      if (res.success) {
        customer.value = res.data
      } else {
        error.value = res.message || 'Login failed'
      }
    } catch (err: any) {
      error.value = err?.data?.message || err?.message || 'Login failed'
    } finally {
      loading.value = false
    }
  }

  /** Customer register */
  async function register(data: {
    firstName: string
    lastName: string
    email: string
    password: string
    phone?: string
    newsletter?: boolean
  }) {
    loading.value = true
    error.value = null
    try {
      const res = await $fetch<{ success: boolean; data: Customer; message?: string }>('/api/auth/register', {
        method: 'POST',
        body: data,
      })
      if (res.success) {
        customer.value = res.data
      } else {
        error.value = res.message || 'Registration failed'
      }
    } catch (err: any) {
      error.value = err?.data?.message || err?.message || 'Registration failed'
    } finally {
      loading.value = false
    }
  }

  /** Admin login */
  async function adminLogin(email: string, password: string) {
    loading.value = true
    error.value = null
    try {
      const res = await $fetch<{ success: boolean; data: User; message?: string }>('/api/auth/admin-login', {
        method: 'POST',
        body: { email, password },
      })
      if (res.success && res.data) {
        user.value = res.data
      } else {
        error.value = res.message || 'Login failed'
      }
    } catch (err: any) {
      error.value = err?.data?.message || err?.message || 'Login failed'
    } finally {
      loading.value = false
    }
  }

  /** Logout */
  async function logout() {
    loading.value = true
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // Ignore logout errors
    } finally {
      user.value = null
      customer.value = null
      loading.value = false
      error.value = null
    }
  }

  /** Fetch current session (cookie-based) */
  async function fetchMe() {
    loading.value = true
    error.value = null
    try {
      // SSR'da cookie'yi manual forward et
      const headers: Record<string, string> = {}
      if (import.meta.server) {
        const reqHeaders = useRequestHeaders(['cookie'])
        if (reqHeaders.cookie) headers.cookie = reqHeaders.cookie
      }

      const res = await $fetch<{
        success: boolean
        data: any
      }>('/api/auth/me', { headers })
      if (res.success && res.data) {
        const { type, ...profile } = res.data
        if (type === 'admin') {
          user.value = profile as User
          customer.value = null
        } else if (type === 'customer') {
          customer.value = profile as Customer
          user.value = null
        }
      } else {
        user.value = null
        customer.value = null
      }
    } catch {
      user.value = null
      customer.value = null
    } finally {
      loading.value = false
    }
  }

  /** Clear error */
  function clearError() {
    error.value = null
  }

  return {
    // State
    user,
    customer,
    loading,
    error,
    // Computed
    isAuthenticated,
    isAdmin,
    isSuperAdmin,
    userRole,
    fullName,
    // Actions
    login,
    register,
    adminLogin,
    logout,
    fetchMe,
    clearError,
  }
})
