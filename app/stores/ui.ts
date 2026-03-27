export const useUiStore = defineStore('ui', () => {
  // ── State ──
  const sidebarCollapsed = ref(false)
  const mobileMenuOpen = ref(false)
  const searchOpen = ref(false)

  // ── Actions ──

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function toggleMobileMenu() {
    mobileMenuOpen.value = !mobileMenuOpen.value
  }

  function toggleSearch() {
    searchOpen.value = !searchOpen.value
  }

  function closeMobileMenu() {
    mobileMenuOpen.value = false
  }

  function closeSearch() {
    searchOpen.value = false
  }

  return {
    // State
    sidebarCollapsed,
    mobileMenuOpen,
    searchOpen,
    // Actions
    toggleSidebar,
    toggleMobileMenu,
    toggleSearch,
    closeMobileMenu,
    closeSearch,
  }
})
