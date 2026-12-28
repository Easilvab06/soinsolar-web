<script setup lang="ts">
const { t } = useI18n()
const p = ref(50)
const F = '/media/servicios-imagenes/movilidad-electrica/instalados/'
</script>

<template>
  <section class="bg-bruma py-20 lg:py-28" aria-labelledby="t-antes">
    <div class="marco grid gap-10 lg:grid-cols-[5fr_6fr] lg:items-center lg:gap-20">
      <div>
        <h2 id="t-antes" class="text-[clamp(2.1rem,1.2rem+3vw,3.75rem)] tracking-tighter">{{ t('movilidad.antes') }}</h2>
        <p class="mt-3 text-lg">{{ t('movilidad.antesT') }}</p>
      </div>
      <div class="comparar relative isolate mx-auto aspect-[4/5] w-full max-w-xl overflow-hidden rounded-3xl bg-noche" :style="{ '--p': p }">
        <NuxtImg format="webp" :src="`${F}despues.jpg`" :alt="t('movilidad.despuesFoto')" width="960" height="1280" sizes="xs:420px md:768px" loading="lazy" class="absolute inset-0 size-full object-cover" />
        <NuxtImg format="webp" :src="`${F}antes.jpg`" :alt="t('movilidad.antesFoto')" width="960" height="1280" sizes="xs:420px md:768px" loading="lazy" class="antes absolute inset-0 size-full object-cover" />
        <span class="absolute top-4 left-4 rounded-full bg-noche px-4 py-1.5 font-medium text-white transition-opacity" :class="p < 24 && 'opacity-0'">{{ t('movilidad.antesE') }}</span>
        <span class="absolute top-4 right-4 rounded-full bg-sol px-4 py-1.5 font-medium transition-opacity" :class="p > 74 && 'opacity-0'">{{ t('movilidad.despuesE') }}</span>
        <input v-model.number="p" type="range" min="0" max="100" step="1" class="absolute inset-0 z-10 size-full cursor-ew-resize touch-pan-y opacity-0" :aria-label="t('movilidad.antesMover')" :aria-valuetext="`${t('movilidad.antesE')} ${p} %`">
        <span class="corte pointer-events-none absolute inset-y-0 w-1.5 -translate-x-1/2 bg-sol" aria-hidden="true"><span class="enchufe absolute top-[58%] left-1/2 h-11 w-16 -translate-1/2" /></span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.antes { clip-path: inset(0 calc(100% - var(--p) * 1%) 0 0); }
.corte { left: calc(var(--p) * 1%); }
input:focus-visible ~ .corte { outline: 3px solid var(--color-cielo); outline-offset: 3px; }
</style>
