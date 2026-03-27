/**
 * useLanguages — wrapper around useI18n for language management.
 * No extra API calls — reads from i18n state (already loaded by plugin).
 */
export function useLanguages() {
  const i18n = useI18n()

  // Locales from i18n state (already fetched by plugin)
  const availableLocales = computed(() => i18n.locales.value)
  const defaultLanguage = computed(() => i18n.locales.value.find((l: any) => l.isDefault) || i18n.locales.value[0])

  async function switchLocale(locale: string) {
    await i18n.setLocale(locale)
  }

  return {
    availableLocales,
    locales: availableLocales,  // alias — pages that destructure as { locales } will work
    defaultLanguage,
    switchLocale,
    loading: ref(false),
  }
}
