<template>
  <component :is="footerComponent" />
</template>

<script setup lang="ts">
import FooterStandard from './footers/FooterStandard.vue'
import FooterMinimal from './footers/FooterMinimal.vue'
import FooterDark from './footers/FooterDark.vue'
import FooterColumns from './footers/FooterColumns.vue'

const { footerStyle } = useTheme()

const footerComponent = computed(() => {
  switch (footerStyle.value) {
    case 'minimal': return FooterMinimal
    case 'dark': return FooterDark
    case 'columns': return FooterColumns
    case 'standard':
    default: return FooterStandard
  }
})
</script>
