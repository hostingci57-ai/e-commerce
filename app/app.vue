<template>
  <UApp>
    <Html :lang="locale">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </Html>
  </UApp>
</template>

<script setup lang="ts">
const { locale } = useI18n()
</script>
