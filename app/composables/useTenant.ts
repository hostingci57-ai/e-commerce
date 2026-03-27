/**
 * useTenant — shorthand composable for tenant store access
 *
 * Usage:
 *   const { tenantId, tenantName, settings, getSetting } = useTenant()
 */
export function useTenant() {
  const store = useTenantStore()

  return {
    /** Reactive tenant ID */
    tenantId: computed(() => store.tenantId),

    /** Reactive tenant name */
    tenantName: computed(() => store.tenantName),

    /** Reactive logo URL */
    logo: computed(() => store.logo),

    /** Reactive primary domain */
    primaryDomain: computed(() => store.primaryDomain),

    /** Reactive settings object */
    settings: computed(() => store.settings),

    /** Whether tenant has been resolved */
    isResolved: computed(() => store.isResolved),

    /** Loading state */
    loading: computed(() => store.loading),

    /** Get a specific setting value */
    getSetting: store.getSetting,

    /** Force re-resolve tenant */
    resolve: store.resolve,
  }
}
