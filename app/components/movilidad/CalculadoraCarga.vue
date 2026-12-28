<script setup lang="ts">
const { t, tm, rt } = useI18n()
const idioma = useIdioma()
const M = '/media/servicios-imagenes/'
// Potencias típicas de cada tipo. La carga rápida se calcula hasta el 80 %: después baja su velocidad.
const CARGADORES = [
  { id: 'portatil', kw: 3.5, hasta: 100, foto: `${M}movilidad-electrica/instalados/portatil-pantalla.jpg` },
  { id: 'pared', kw: 7.5, hasta: 100, foto: `${M}movilidad-electrica/instalados/evinka-cerca.jpg` },
  { id: 'rapida', kw: 50, hasta: 80, foto: `${M}edc-rapida.jpg` },
] as const
const EFICIENCIA = 0.9
const CONEXION = 21 * 60 // 9 p. m.
const BARRAS = 20
const n = ref(1)
const llega = ref(20)
const kwh = ref(60)
const c = computed(() => CARGADORES[n.value]!)
const minutos = computed(() => Math.max(5, Math.round((kwh.value * (c.value.hasta - llega.value) / 100 / (c.value.kw * EFICIENCIA)) * 60 / 5) * 5))
const horas = computed(() => Math.floor(minutos.value / 60))
const resto = computed(() => minutos.value % 60)
const decimal = (v: number) => (idioma.value === 'es' ? String(v).replace('.', ',') : String(v))
function hora(min: number) {
  const h = Math.floor(min / 60) % 24
  return `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${idioma.value === 'es' ? (h < 12 ? 'a. m.' : 'p. m.') : (h < 12 ? 'a.m.' : 'p.m.')}`
}
const frase = computed(() => {
  const fin = CONEXION + minutos.value
  return t('movilidad.frase', { inicio: hora(CONEXION), fin: hora(fin), dia: rt((tm('movilidad.dias') as any[])[Math.min(2, Math.floor(fin / 1440))]) }).replace(/\.\.$/, '.')
})
// Cada barra vale 5 %: con carga, por cargar o fuera del cálculo.
const estado = (i: number) => (i * 5 <= llega.value ? 'llena' : i * 5 <= c.value.hasta ? 'carga' : 'vacia')
const ritmo = computed(() => `${[130, 75, 22][n.value]}ms`) // a más potencia, más rápido se llena

const pestanas = useTemplateRef<HTMLButtonElement[]>('pestanas')
function teclas(e: KeyboardEvent) {
  const total = CARGADORES.length
  const d = ({ ArrowRight: (n.value + 1) % total, ArrowDown: (n.value + 1) % total, ArrowLeft: (n.value + total - 1) % total, ArrowUp: (n.value + total - 1) % total, Home: 0, End: total - 1 } as Record<string, number>)[e.key]
  if (d === undefined) return
  e.preventDefault(); n.value = d; pestanas.value?.[d]?.focus()
}
</script>

<template>
  <section class="sobre-oscuro bg-noche-hondo py-20 text-white lg:py-28" aria-labelledby="t-calculo">
    <div class="marco">
      <h2 id="t-calculo" class="text-[clamp(2.1rem,1.2rem+3vw,3.75rem)] tracking-tighter">{{ t('movilidad.calculo') }}</h2>
      <p class="mt-3 text-lg text-cielo-100">{{ t('movilidad.calculoT') }}</p>
      <div class="mt-10 grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div role="tablist" :aria-label="t('movilidad.cargador')" class="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-3" @keydown="teclas">
          <button
            v-for="(o, i) in CARGADORES" :id="`cargador-${o.id}`" :key="o.id" ref="pestanas" type="button" role="tab" :aria-selected="n === i" aria-controls="panel-carga" :tabindex="n === i ? 0 : -1"
            class="flex cursor-pointer flex-col overflow-hidden rounded-2xl text-left transition-colors lg:flex-row lg:items-stretch" :class="n === i ? 'bg-sol text-noche' : 'bg-noche hover:bg-cielo-800'" @click="n = i"
          >
            <NuxtImg format="webp" :src="o.foto" alt="" width="360" height="360" fit="cover" sizes="xs:360px" loading="lazy" class="aspect-square w-full object-cover lg:w-36" />
            <span class="flex flex-1 flex-col justify-center p-3 lg:px-6 lg:py-4">
              <span class="leading-tight font-semibold lg:text-2xl lg:tracking-tight">{{ t(`movilidad.cargadores.${o.id}`) }}</span>
              <span class="text-sm lg:text-base">{{ decimal(o.kw) }} kW</span>
              <span class="mt-1 hidden text-[0.9375rem] leading-snug lg:block">{{ t(`movilidad.cargadoresT.${o.id}`) }}</span>
            </span>
          </button>
        </div>

        <div id="panel-carga" role="tabpanel" :aria-labelledby="`cargador-${c.id}`" class="min-w-0">
          <p class="lg:hidden">{{ t(`movilidad.cargadoresT.${c.id}`) }}</p>
          <div aria-live="polite">
            <p class="mt-6 flex flex-wrap items-baseline gap-x-4 text-[clamp(3.6rem,2rem+7vw,7.5rem)] leading-none font-semibold tracking-tighter text-sol-claro tabular-nums lg:mt-0">
              <span v-if="horas">{{ horas }}<small class="ml-1 text-[0.4em] tracking-tight">h</small></span>
              <span v-if="resto || !horas">{{ resto }}<small class="ml-1 text-[0.4em] tracking-tight">min</small></span>
            </p>
            <p class="mt-4 text-lg md:text-xl">{{ frase }}</p>
          </div>

          <div class="mt-8 flex items-center gap-1.5" aria-hidden="true">
            <div :key="c.id" class="bateria flex h-20 flex-1 gap-1 rounded-2xl p-2 ring-2 ring-white/70 ring-inset md:h-28 md:gap-1.5 md:p-3" :style="{ '--ritmo': ritmo }">
              <span v-for="i in BARRAS" :key="i" class="flex-1 rounded-sm transition-colors md:rounded-md" :class="estado(i)" :style="{ '--i': i - llega / 5 }" />
            </div>
            <span class="h-8 w-2 rounded-r-md bg-white/70 md:h-11" />
          </div>
          <p class="mt-2 text-right text-[0.9375rem]">{{ t('movilidad.hasta', { n: c.hasta }) }}</p>

          <div class="mt-6 grid gap-7 md:grid-cols-2 md:gap-10">
            <label class="block"><span class="flex justify-between font-medium"><span>{{ t('movilidad.llegas') }}</span><output class="tabular-nums">{{ llega }} %</output></span>
              <input v-model.number="llega" type="range" min="5" max="75" step="5" class="cable mt-3" :style="{ '--p': (llega - 5) / 70 }" :aria-valuetext="`${llega} %`"></label>
            <label class="block"><span class="flex justify-between font-medium"><span>{{ t('movilidad.bateria') }}</span><output class="tabular-nums">{{ kwh }} kWh</output></span>
              <input v-model.number="kwh" type="range" min="10" max="100" step="5" class="cable mt-3" :style="{ '--p': (kwh - 10) / 90 }" :aria-valuetext="`${kwh} kWh`"></label>
          </div>
          <a class="boton mt-9" :href="whatsapp(t('movilidad.mensaje', { tipo: t(`movilidad.cargadores.${c.id}`) }))" target="_blank" rel="noopener">{{ t('movilidad.pedir') }}</a>
          <p class="mt-6 max-w-2xl text-sm text-cielo-200">{{ t('movilidad.nota', { kw: decimal(c.kw) }) }} <template v-if="c.id === 'rapida'">{{ t('movilidad.notaRapida') }}</template></p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.llena { background: #fff; }
.carga { background: var(--color-sol); }
.vacia { background: rgb(255 255 255 / 0.14); }
@media (prefers-reduced-motion: no-preference) {
  .bateria .carga { animation: cargar 0.35s cubic-bezier(0.3, 1.4, 0.5, 1) both; animation-delay: calc(var(--i) * var(--ritmo)); }
}
@keyframes cargar { from { background: rgb(255 255 255 / 0.14); scale: 1 0.55; } }
</style>
