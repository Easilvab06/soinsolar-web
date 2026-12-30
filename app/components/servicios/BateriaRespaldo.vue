<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
// Vatios promedio mientras el equipo está en uso.
const EQUIPOS = [{ id: 'nevera', w: 60 }, { id: 'luces', w: 60 }, { id: 'internet', w: 15 }, { id: 'tv', w: 100 }, { id: 'portatil', w: 65 }, { id: 'ventilador', w: 55 }, { id: 'camaras', w: 40 }, { id: 'aire', w: 900 }] as const
const MODULO = 5
const usa = ref<string[]>(['nevera', 'luces', 'internet', 'portatil'])
const horas = ref(10)
const vatios = computed(() => EQUIPOS.reduce((s, e) => s + (usa.value.includes(e.id) ? e.w : 0), 0))
const kwh = computed(() => (vatios.value * horas.value) / 1000 / 0.8) // 20 % para pérdidas y reserva
const modulos = computed(() => Math.max(1, Math.ceil(kwh.value / MODULO - 0.001)))
const llena = (i: number) => limitar(kwh.value / MODULO - (i - 1), 0, 1)
const num = (v: number) => v.toLocaleString(idioma.value === 'en' ? 'en-US' : 'es-CO', { maximumFractionDigits: 1 })
const mensaje = computed(() => t('respaldo.mensaje', { lista: usa.value.map((k) => t(`respaldo.e.${k}`).toLowerCase()).join(', '), h: horas.value, kwh: num(kwh.value) }))
</script>

<template>
  <section class="sobre-oscuro bg-noche-hondo py-20 text-white lg:py-28" aria-labelledby="t-respaldo">
    <div class="marco">
      <h2 id="t-respaldo" class="titulo-panel max-w-[18ch]">{{ t('respaldo.titulo') }}</h2>
      <p class="mt-3 text-lg text-cielo-100">{{ t('respaldo.bajada') }}</p>
      <div class="mt-10 grid gap-10 lg:grid-cols-[6fr_6fr] lg:gap-20">
        <div>
          <fieldset><legend class="sr-only">{{ t('respaldo.equipos') }}</legend>
            <div class="grid grid-cols-2 gap-2"><label v-for="e in EQUIPOS" :key="e.id" class="opcion"><input v-model="usa" type="checkbox" :value="e.id" class="sr-only"><span class="font-semibold">{{ t(`respaldo.e.${e.id}`) }}</span><span class="text-[0.9375rem]">{{ e.w }} W</span></label></div>
          </fieldset>
          <label class="mt-8 block"><span class="flex justify-between font-medium"><span>{{ t('respaldo.horas') }}</span><output class="tabular-nums">{{ horas }} h</output></span>
            <input v-model.number="horas" type="range" min="2" max="24" step="1" class="cable mt-2" :style="{ '--p': (horas - 2) / 22 }" :aria-valuetext="`${horas} h`"></label>
        </div>
        <div class="flex flex-col">
          <div aria-live="polite"><p class="text-[clamp(3.6rem,2rem+7vw,7.5rem)] leading-none font-semibold tracking-tighter text-sol-claro tabular-nums">{{ num(kwh) }}<small class="ml-2 text-[0.4em] tracking-tight">kWh</small></p>
            <p class="mt-4 text-lg md:text-xl">{{ vatios ? t('respaldo.frase', { h: horas, n: modulos }, modulos) : t('respaldo.nada') }}</p></div>
          <ul class="mt-8 flex flex-wrap items-end gap-3" aria-hidden="true"><li v-for="i in modulos" :key="i" class="modulo"><span :style="{ height: `${llena(i) * 100}%` }" /></li></ul>
          <a class="boton mt-9 self-start" :href="whatsapp(mensaje)" target="_blank" rel="noopener">{{ t('respaldo.pedir') }}</a>
          <p class="mt-6 text-sm text-cielo-200">{{ t('respaldo.nota') }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.opcion { display: flex; flex-direction: column; justify-content: center; min-height: 4.6rem; padding: 0.7rem 1.1rem; border-radius: 1rem; line-height: 1.3; background: var(--color-noche); cursor: pointer; transition: background-color 0.15s, color 0.15s; }
.opcion:hover { background: var(--color-cielo-800); } .opcion:has(:checked) { background: var(--color-sol); color: var(--color-noche); } .opcion:has(:focus-visible) { outline: 3px solid var(--color-sol-claro); outline-offset: 3px; }
.modulo { position: relative; width: 4.6rem; height: 8.2rem; padding: 0.4rem; border-radius: 0.8rem; display: flex; align-items: flex-end; box-shadow: inset 0 0 0 2px rgb(255 255 255 / 0.7); }
.modulo::before { content: ''; position: absolute; top: -0.45rem; left: 32%; right: 32%; height: 0.45rem; border-radius: 3px 3px 0 0; background: rgb(255 255 255 / 0.7); }
.modulo span { width: 100%; border-radius: 0.5rem; background: var(--color-sol); transition: height 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); }
@media (prefers-reduced-motion: no-preference) { .modulo { animation: entra 0.35s cubic-bezier(0.3, 1.4, 0.5, 1); } }
@keyframes entra { from { scale: 0.7; opacity: 0; } }
</style>
