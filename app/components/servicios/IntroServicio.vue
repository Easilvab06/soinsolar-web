<script setup lang="ts">
const { clave } = defineProps<{ clave: string }>()
const { t, tm, rt } = useI18n()
const lineas = computed(() => (tm(`intro.${clave}.lineas`) as any[]).map((l) => rt(l)))
</script>

<template>
  <section class="marco grid gap-8 pt-16 pb-14 md:pt-24 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:pt-32 lg:pb-24" :aria-labelledby="`t-intro-${clave}`">
    <h2 :id="`t-intro-${clave}`" class="titulo">{{ t(`intro.${clave}.titulo`) }}</h2>
    <div class="space-y-5 text-xl leading-snug tracking-tight md:text-[1.7rem] lg:pt-2">
      <p v-for="l in lineas" :key="l" class="linea">{{ l }}</p>
    </div>
  </section>
</template>

<style scoped>
.linea:last-child { font-weight: 600; }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .linea { animation: leer linear both; animation-timeline: view(); animation-range: entry 60% cover 38%; }
} }
</style>
