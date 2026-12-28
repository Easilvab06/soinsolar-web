<script setup lang="ts">
const { t } = useI18n()
// Puntos y tramos medidos sobre la foto, en una cuadrícula de 900 × 1020.
const PASOS = [
  { id: 'medidor', x: 425, y: 770 },
  { id: 'tubo', x: 319, y: 610, tramo: 'M425 770 V840 Q425 852 412 852 H319 V610' },
  { id: 'tablero', x: 312, y: 342, tramo: 'M319 610 V342' },
  { id: 'cargador', x: 538, y: 280, tramo: 'M312 342 H350 Q362 342 362 356 V430 C375 480 490 480 512 352 L538 280' },
  { id: 'conector', x: 772, y: 400, tramo: 'M538 280 L545 356 C560 450 640 425 662 335 C680 250 730 215 780 245 C815 275 815 340 772 400' },
]
const activo = ref(0)
</script>

<template>
  <section class="marco grid gap-10 py-20 lg:grid-cols-2 lg:grid-rows-[1fr_auto_1fr] lg:gap-x-20 lg:gap-y-0 lg:py-32" aria-labelledby="t-partes">
    <div class="lg:col-start-2 lg:row-start-1 lg:self-end">
      <h2 id="t-partes" class="text-[clamp(2.1rem,1.2rem+3vw,3.75rem)] tracking-tighter">{{ t('movilidad.partes') }}</h2>
      <p class="mt-3 text-lg">{{ t('movilidad.partesT') }}</p>
    </div>
    <div class="relative mx-auto w-full max-w-xl self-center lg:col-start-1 lg:row-span-3 lg:row-start-1">
      <NuxtImg format="webp" src="/media/servicios-imagenes/movilidad-electrica/instalados/instalacion-completa.jpg" :alt="t('movilidad.partesFoto')" width="960" height="1088" sizes="xs:420px md:768px" loading="lazy" class="block w-full rounded-3xl" />
      <svg viewBox="0 0 900 1020" class="pointer-events-none absolute inset-0 size-full" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <g v-for="(p, i) in PASOS" :key="p.id" class="tramo" :class="{ on: i <= activo }"><template v-if="p.tramo"><path :d="p.tramo" pathLength="1" stroke="var(--color-noche-hondo)" stroke-width="20" /><path :d="p.tramo" pathLength="1" stroke="var(--color-sol-claro)" stroke-width="10" /></template></g>
      </svg>
      <button
        v-for="(p, i) in PASOS" :key="p.id" type="button" :aria-label="`${i + 1}. ${t(`movilidad.paso.${p.id}`)}`" :aria-pressed="activo === i"
        class="absolute grid size-9 md:size-11 -translate-1/2 cursor-pointer place-items-center rounded-full font-semibold ring-3 ring-noche-hondo md:ring-4 transition-[background-color,scale] duration-300"
        :class="[i <= activo ? 'bg-sol-claro text-noche' : 'bg-white text-noche', activo === i && 'scale-125']" :style="{ left: `${p.x / 9}%`, top: `${p.y / 10.2}%` }" @click="activo = i"
      >{{ i + 1 }}</button>
    </div>
    <div class="lg:col-start-2 lg:row-start-2">
      <ol class="divide-y lg:mt-8 divide-cielo-200 border-y border-cielo-200">
        <li v-for="(p, i) in PASOS" :key="p.id">
          <h3><button :id="`paso-${p.id}`" type="button" class="flex min-h-16 w-full cursor-pointer items-center gap-4 text-left text-xl md:text-2xl" :aria-expanded="activo === i" :aria-controls="`texto-${p.id}`" @click="activo = i">
            <span class="grid size-9 shrink-0 place-items-center rounded-full text-base transition-colors" :class="i <= activo ? 'bg-sol' : 'bg-bruma'">{{ i + 1 }}</span>{{ t(`movilidad.paso.${p.id}`) }}
          </button></h3>
          <div :id="`texto-${p.id}`" role="region" :aria-labelledby="`paso-${p.id}`" class="grid transition-[grid-template-rows,visibility] duration-300" :class="activo === i ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'">
            <div class="overflow-hidden"><p class="pb-5 pl-[3.25rem] text-lg">{{ t(`movilidad.pasoT.${p.id}`) }}</p></div>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
/* La energía avanza por el cable hasta el punto elegido. */
.tramo path { stroke-dasharray: 1 2; stroke-dashoffset: 1.05; opacity: 0; transition: stroke-dashoffset 0.7s ease-in-out, opacity 0.1s 0.6s; }
.tramo.on path { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 0.7s ease-in-out, opacity 0.1s; }
</style>
