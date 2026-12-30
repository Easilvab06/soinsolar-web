<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
const F = '/media/servicios-imagenes/paneles/'
const p = ref(55)
const DATOS = ['dia', 'noche'] as const
</script>

<template>
  <section class="sobre-oscuro bg-noche-hondo py-20 text-white lg:py-28" aria-labelledby="t-noche">
    <div class="marco grid gap-10 lg:grid-cols-[4fr_7fr] lg:items-center lg:gap-16">
      <div>
        <h2 id="t-noche" class="titulo-panel">{{ t('noche.titulo') }}</h2>
        <p class="mt-3 text-lg text-cielo-100">{{ t('noche.bajada') }}</p>
        <dl class="mt-8 grid gap-6"><div v-for="d in DATOS" :key="d" class="transition-opacity duration-300" :class="(d === 'dia' ? p > 12 : p < 88) ? '' : 'opacity-45'"><dt class="text-xl font-semibold tracking-tight">{{ t(`noche.${d}`) }}</dt><dd class="mt-1 text-lg">{{ t(`noche.${d}T`) }}</dd></div></dl>
        <NuxtLink class="enlace mt-8 inline-block" :to="CATEGORIAS.find((c) => c.id === 'iluminacion')![idioma]">{{ t('noche.ver') }}</NuxtLink>
      </div>
      <div class="comparar relative isolate aspect-[4/3] w-full overflow-hidden rounded-3xl bg-noche" :style="{ '--p': p }">
        <NuxtImg format="webp" :src="`${F}toche-noche.jpg`" :alt="t('noche.fotoNoche')" width="1200" height="900" sizes="xs:420px md:768px lg:1024px" loading="lazy" class="absolute inset-0 size-full object-cover" />
        <NuxtImg format="webp" :src="`${F}toche-dia.jpg`" :alt="t('noche.fotoDia')" width="1200" height="900" sizes="xs:420px md:768px lg:1024px" loading="lazy" class="dia absolute inset-0 size-full object-cover" />
        <input v-model.number="p" type="range" min="0" max="100" step="1" class="absolute inset-0 z-10 size-full cursor-ew-resize touch-pan-y opacity-0" :aria-label="t('noche.mover')" :aria-valuetext="`${t('noche.dia')} ${p} %`">
        <span class="corte" aria-hidden="true"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#151e39" /><path d="M40 2a38 38 0 0 0 0 76Z" fill="#ffd84a" /><path d="M40 24a16 16 0 0 0 0 32Z" fill="#fff" /><path d="M40 24a16 16 0 0 1 0 32Z" fill="#dce5f5" /><circle cx="46" cy="36" r="3" fill="#b4c1da" /><circle cx="49" cy="46" r="2" fill="#b4c1da" /><path d="M30 16l3 6M18 26l6 4M14 40h7M18 54l6-4M30 64l3-6" stroke="#fff" stroke-width="3.5" stroke-linecap="round" /></svg></span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.dia { clip-path: inset(0 calc(100% - var(--p) * 1%) 0 0); }
.corte { position: absolute; inset-block: 0; left: calc(var(--p) * 1%); width: 5px; margin-left: -2.5px; background: #fff; pointer-events: none; }
.corte svg { position: absolute; top: 74%; left: 50%; width: 4.2rem; max-width: none; translate: -50% -50%; filter: drop-shadow(0 0 0.8rem rgb(0 0 0 / 0.5)); }
input:focus-visible ~ .corte { outline: 3px solid var(--color-sol-claro); outline-offset: 3px; }
</style>
