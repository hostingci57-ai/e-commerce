/**
 * Theme plugin (client-only)
 * Applies CSS variables to document root when the tenant theme is loaded.
 * Watches for theme changes and re-applies automatically.
 */
export default defineNuxtPlugin({
  name: 'theme-apply',
  dependsOn: ['tenant-resolve'],
  setup() {
    const { applyTheme, themeConfig } = useTheme()

    // Apply theme once config is available
    if (themeConfig.value) {
      applyTheme()
    }

    // Watch for theme config changes (e.g., after async resolve or admin changes)
    watch(
      () => themeConfig.value,
      (newConfig) => {
        if (newConfig) {
          applyTheme()
        }
      },
      { deep: true },
    )
  },
})
