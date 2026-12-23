<script setup lang="ts">
// Un rectángulo por panel. `columnas` es cuántas caben en todo el ancho del marco: fija la escala común.
const props = defineProps<{ paneles: number; filas: number; columnas: number; etiqueta: string }>()
const W = 12; const H = 21 // celda: panel de 10 × 19 más la separación
const completas = computed(() => Math.floor(props.paneles / props.filas))
const resto = computed(() => props.paneles % props.filas)
const cols = computed(() => completas.value + (resto.value ? 1 : 0))
const id = useId()
</script>

<template>
  <svg class="malla" role="img" :aria-label="etiqueta" :viewBox="`0 0 ${cols * W} ${filas * H}`" :style="{ width: `${(cols / columnas) * 100}cqw` }">
    <defs>
      <pattern :id="id" :width="W" :height="H" patternUnits="userSpaceOnUse">
        <rect x="1" y="1" width="10" height="19" rx=".8" fill="#1f2b4e" />
        <path d="M1 7.3h10M1 13.6h10M6 1v19" stroke="#2f74c0" stroke-width=".7" />
      </pattern>
    </defs>
    <rect :width="completas * W" :height="filas * H" :fill="`url(#${id})`" />
    <rect v-if="resto" :x="completas * W" :y="(filas - resto) * H" :width="W" :height="resto * H" :fill="`url(#${id})`" />
  </svg>
</template>

<style scoped>:where(.malla) { display: block; }
.malla { height: auto; max-width: 100%; }</style>
