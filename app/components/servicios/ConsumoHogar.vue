<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
// Vatios típicos: equipo corriente y equipo eficiente. La nevera se prende y se apaga sola: es su promedio en 24 horas.
const EQUIPOS = [
  { id: 'aire', w: 1500, efi: 900, max: 24, color: '#2f74c0', claro: false },
  { id: 'ducha', w: 3500, max: 3, color: '#1f2b4e', claro: false },
  { id: 'nevera', w: 90, efi: 45, color: '#8fbbe6', claro: true },
  { id: 'bombillos', w: 600, efi: 90, max: 14, color: '#ebbd18', claro: true },
  { id: 'tv', w: 250, max: 14, color: '#b4482a', claro: false },
] as const
const horas = reactive<Record<string, number>>({ aire: 6, ducha: 0.5, nevera: 24, bombillos: 6, tv: 5 })
const eficiente = reactive<Record<string, boolean>>({})
const kwh = (e: (typeof EQUIPOS)[number]) => ((eficiente[e.id] && 'efi' in e ? e.efi : e.w) * horas[e.id]! * 30) / 1000
const lista = computed(() => EQUIPOS.map((e) => ({ ...e, kwh: Math.round(kwh(e)) })))
const total = computed(() => lista.value.reduce((s, e) => s + e.kwh, 0))
const antes = computed(() => EQUIPOS.reduce((s, e) => s + Math.round((e.w * horas[e.id]! * 30) / 1000), 0))
const mayor = computed(() => lista.value.reduce((a, b) => (b.kwh > a.kwh ? b : a)))
const num = (v: number) => v.toLocaleString(idioma.value === 'en' ? 'en-US' : 'es-CO', { maximumFractionDigits: 1 })
</script>

<template>
  <section class="bg-bruma py-20 lg:py-28" aria-labelledby="t-consumo">
    <div class="marco">
      <h2 id="t-consumo" class="titulo-panel max-w-[18ch]">{{ t('consumo.titulo') }}</h2>
      <p class="mt-3 max-w-2xl text-lg">{{ t('consumo.bajada') }}</p>
      <div class="mt-10 grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-20">
        <ul class="divide-y divide-cielo-200 border-y border-cielo-200">
          <li v-for="e in EQUIPOS" :key="e.id" class="py-5">
            <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h3 class="flex items-center gap-3 text-xl"><span class="size-4 rounded-full" :style="{ background: e.color }" />{{ t(`consumo.e.${e.id}`) }}</h3>
              <button v-if="'efi' in e" type="button" class="min-h-11 cursor-pointer rounded-full px-4 text-[0.9375rem] font-medium transition-colors" :class="eficiente[e.id] ? 'bg-noche text-white' : 'bg-white hover:bg-cielo-100'" :aria-pressed="!!eficiente[e.id]" @click="eficiente[e.id] = !eficiente[e.id]">{{ t(`consumo.cambio.${e.id}`) }}</button>
            </div>
            <label v-if="'max' in e" class="mt-1 block"><span class="flex justify-between text-[0.9375rem]"><span>{{ t('consumo.horas') }}</span><output class="font-medium tabular-nums">{{ num(horas[e.id]!) }} h</output></span>
              <input v-model.number="horas[e.id]" type="range" min="0" :max="e.max" step="0.5" class="cable" :style="{ '--p': horas[e.id]! / e.max }" :aria-label="`${t(`consumo.e.${e.id}`)}. ${t('consumo.horas')}`" :aria-valuetext="`${num(horas[e.id]!)} h`"></label>
            <p v-else class="mt-1 text-[0.9375rem]">{{ t('consumo.siempre') }}</p>
          </li>
        </ul>

        <!-- La factura: cada equipo ocupa el papel según lo que gasta. -->
        <div class="lg:sticky lg:top-28 lg:self-start">
          <div class="factura">
            <p class="text-lg font-medium">{{ t('consumo.factura') }}</p>
            <p class="mt-1 text-[clamp(3.4rem,2rem+4vw,5.2rem)] leading-none font-semibold tracking-tighter tabular-nums" aria-live="polite">{{ num(total) }}<small class="ml-2 text-[0.38em] tracking-tight">{{ t('consumo.unidad') }}</small></p>
            <ul class="mt-6 flex h-[24rem] flex-col gap-1">
              <li v-for="e in lista" :key="e.id" class="tira" :class="{ corta: e.kwh / total < 0.055 }" :style="{ flexGrow: Math.max(e.kwh, total * 0.012, 0.1), background: e.color, color: e.claro ? 'var(--color-noche)' : '#fff' }"><span>{{ t(`consumo.e.${e.id}`) }}</span><b>{{ total ? Math.round(e.kwh / total * 100) : 0 }}{{ idioma === 'en' ? '%' : '\u00a0%' }}</b></li>
            </ul>
          </div>
          <p class="mt-7 text-lg" aria-live="polite">{{ total < antes ? t('consumo.bajo', { n: num(antes - total), p: Math.round((1 - total / antes) * 100) }) : total ? t('consumo.mayor', { equipo: t(`consumo.e.${mayor.id}`).toLowerCase() }) : t('consumo.nada') }}</p>
        </div>
      </div>
      <p class="mt-8 max-w-3xl text-sm text-[#56627f]">{{ t('consumo.nota') }}</p>
    </div>
  </section>
</template>

<style scoped>
.factura { --d: 0.7rem; padding: 2rem 1.75rem 2.4rem; background: #fff; 
  mask: linear-gradient(#000 0 0) top / 100% calc(100% - var(--d)) no-repeat, conic-gradient(from -45deg at bottom, #000 90deg, #0000 0) bottom / calc(var(--d) * 2) var(--d) repeat-x; }
.tira { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 4px; flex-basis: 0; padding-inline: 1rem; border-radius: 0.4rem; overflow: hidden; line-height: 1.1; transition: flex-grow 0.35s cubic-bezier(0.2, 0.8, 0.2, 1); }
.tira b { font-weight: 600; font-variant-numeric: tabular-nums; }
.tira span, .tira b { transition: opacity 0.2s; } .corta span, .corta b { opacity: 0; }
</style>
