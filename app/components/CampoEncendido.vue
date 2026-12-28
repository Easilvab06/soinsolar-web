<script setup lang="ts">
// Un campo de paneles que se encienden de izquierda a derecha, uno por uno.
const props = defineProps<{ total: number; encendidos: number; filas: number }>()
const W = 12; const H = 21 // celda: panel de 10 × 19 más la separación
const cols = computed(() => Math.ceil(props.total / props.filas))
const completas = computed(() => Math.floor(props.encendidos / props.filas))
const resto = computed(() => props.encendidos % props.filas)
const id = useId()
</script>

<template>
  <svg class="campo-solar" aria-hidden="true" :viewBox="`0 0 ${cols * W} ${filas * H}`">
    <defs>
      <pattern :id="`${id}-n`" :width="W" :height="H" patternUnits="userSpaceOnUse">
        <rect x="1" y="1" width="10" height="19" rx=".8" fill="#2a3c6d" />
        <path d="M1 7.3h10M1 13.6h10M6 1v19" stroke="#41598f" stroke-width=".6" />
      </pattern>
      <pattern :id="`${id}-s`" :width="W" :height="H" patternUnits="userSpaceOnUse">
        <rect x="1" y="1" width="10" height="19" rx=".8" fill="#ffd84a" />
        <path d="M1 7.3h10M1 13.6h10M6 1v19" stroke="#c4960a" stroke-width=".6" />
      </pattern>
    </defs>
    <rect :width="cols * W" :height="filas * H" :fill="`url(#${id}-n)`" />
    <rect :width="completas * W" :height="filas * H" :fill="`url(#${id}-s)`" />
    <rect :x="completas * W" :width="W" :height="resto * H" :fill="`url(#${id}-s)`" />
  </svg>
</template>

<style scoped>:where(.campo-solar) { display: block; }
.campo-solar { width: 100%; height: auto; }</style>
