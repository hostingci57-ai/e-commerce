/**
 * Global i18n middleware — parse locale from URL prefix
 *
 * URL pattern: /en/panel -> locale='en', path='/panel'
 * Default locale has no prefix (prefix_except_default strategy)
 */
export default defineNuxtRouteMiddleware((to) => {
  const { locale, locales, setLocale } = useI18n()

  // Parse first segment: /en/panel -> 'en'
  const firstSegment = to.path.split('/')[1]
  if (!firstSegment) return

  const matchedLocale = locales.value.find(l => l.code === firstSegment)

  if (matchedLocale && matchedLocale.code !== locale.value) {
    // URL has a different locale — switch to it
    setLocale(matchedLocale.code)
  }
})
