<template>
  <component
    :is="headerComponent"
    @toggle-mobile-menu="emit('toggleMobileMenu')"
    @toggle-search="emit('toggleSearch')"
    @open-cart="emit('openCart')"
  />
</template>

<script setup lang="ts">
import HeaderStandard from './headers/HeaderStandard.vue'
import HeaderCentered from './headers/HeaderCentered.vue'
import HeaderMinimal from './headers/HeaderMinimal.vue'
import HeaderMega from './headers/HeaderMega.vue'

const emit = defineEmits<{
  toggleMobileMenu: []
  toggleSearch: []
  openCart: []
}>()

const { headerStyle } = useTheme()

const headerComponent = computed(() => {
  switch (headerStyle.value) {
    case 'centered': return HeaderCentered
    case 'minimal': return HeaderMinimal
    case 'mega': return HeaderMega
    case 'standard':
    default: return HeaderStandard
  }
})
</script>
