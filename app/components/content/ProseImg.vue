<script setup lang="ts">
defineProps<{ src: string; alt?: string }>()
</script>

<template><NuxtImg format="webp" :src="src" :alt="alt ?? ''" sizes="xs:420px sm:720px lg:1000px" loading="lazy" /></template>
