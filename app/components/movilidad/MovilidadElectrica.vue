<script setup lang="ts">
const { t, tm, rt } = useI18n()
const poema = computed(() => (tm('movilidad.poema') as any[]).map((l) => rt(l)))
</script>

<template>
  <div>
    <section class="marco grid gap-8 pt-16 pb-14 md:pt-24 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:pt-32 lg:pb-20" aria-labelledby="t-viaje">
      <h2 id="t-viaje" class="titulo">{{ t('movilidad.titulo') }}</h2>
      <div class="space-y-5 text-xl leading-snug tracking-tight md:text-[1.7rem] lg:pt-2">
        <p v-for="linea in poema" :key="linea" class="linea">{{ linea }}</p>
      </div>
    </section>
    <VitrinaCargadores />
    <CalculadoraCarga />
    <PartesInstalacion />
    <AntesDespues />
  </div>
</template>

<style scoped>
.linea:last-child { font-weight: 600; }
/* Cada línea se enciende al llegar a la altura de lectura. */
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .linea { animation: leer linear both; animation-timeline: view(); animation-range: entry 60% cover 38%; }
} }
</style>
