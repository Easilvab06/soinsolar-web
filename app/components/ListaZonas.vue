<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <ul>
    <li v-for="z in ZONAS" :key="z.id">
      <a :href="telefono(z.tel)">{{ z.tel }}</a>
      <span>{{ t(`zonas.${z.id}`) }}<small v-if="z.id !== 'cundinamarca'">{{ z.deptos.join(', ') }}</small></span>
    </li>
  </ul>
</template>

<style scoped>
ul { display: grid; gap: 1rem; }
li { display: grid; grid-template-columns: 9.5rem 1fr; gap: 1rem; align-items: baseline; }
a { font-size: 1.25rem; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
a:hover { text-decoration: underline; text-underline-offset: 0.3em; }
small { display: block; font-size: 0.875rem; opacity: 0.82; }
</style>
