<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
const fp = ref(0.74)
const reactiva = computed(() => Math.round(Math.tan(Math.acos(fp.value)) * 100)) // kVArh por cada 100 kWh
// El borde del vaso es el límite de la norma: 50 de reactiva por cada 100 de activa.
const FONDO = 420; const CERVEZA = 200; const BORDE = FONDO - CERVEZA - CERVEZA / 2
const tope = computed(() => FONDO - CERVEZA - (reactiva.value / 100) * CERVEZA)
const pasa = computed(() => Math.max(0, reactiva.value - 50))
const derrame = computed(() => Math.min(1, pasa.value / 45))
const num = (v: number) => v.toLocaleString(idioma.value === 'en' ? 'en-US' : 'es-CO', { minimumFractionDigits: 2 })
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches
let cuadro = 0
function corregir() {
  cancelAnimationFrame(cuadro)
  const desde = fp.value; const hasta = desde > 0.95 ? 0.74 : 0.98; const inicio = performance.now()
  if (quieto()) { fp.value = hasta; return }
  const paso = (ya: number) => { const k = Math.min(1, (ya - inicio) / 1100); fp.value = Math.round((desde + (hasta - desde) * (1 - (1 - k) ** 3)) * 100) / 100; if (k < 1) cuadro = requestAnimationFrame(paso) }
  cuadro = requestAnimationFrame(paso)
}
onBeforeUnmount(() => cancelAnimationFrame(cuadro))
</script>

<template>
  <section class="overflow-hidden bg-sol py-20 lg:py-28" aria-labelledby="t-vaso">
    <div class="marco grid gap-10 lg:grid-cols-[6fr_5fr] lg:items-center lg:gap-20">
      <div>
        <h2 id="t-vaso" class="titulo-panel max-w-[15ch]">{{ t('vaso.titulo') }}</h2>
        <p class="mt-4 max-w-xl text-lg">{{ t('vaso.bajada') }}</p>
        <label class="mt-9 block max-w-xl"><span class="flex items-baseline justify-between font-medium"><span>{{ t('vaso.fp') }}</span><output class="text-3xl font-semibold tracking-tight tabular-nums">{{ num(fp) }}</output></span>
          <input v-model.number="fp" type="range" min="0.65" max="1" step="0.01" class="cable oscuro mt-2" :style="{ '--p': (fp - 0.65) / 0.35 }" :aria-valuetext="num(fp)"></label>
        <p class="mt-4 min-h-[6.4em] max-w-xl text-lg md:min-h-[4.8em]" aria-live="polite">{{ t(pasa ? 'vaso.pasa' : 'vaso.cabe', { n: reactiva, p: pasa }) }}</p>
        <div class="mt-4 flex flex-wrap gap-3">
          <button type="button" class="boton cursor-pointer !bg-noche !text-white" @click="corregir">{{ t(fp > 0.95 ? 'vaso.quitar' : 'vaso.poner') }}</button>
          <a class="boton !bg-white" :href="whatsapp(t('vaso.mensaje'))" target="_blank" rel="noopener">{{ t('vaso.pedir') }}</a>
        </div>
        <p class="mt-7 max-w-xl text-sm">{{ t('vaso.nota') }} <a class="underline underline-offset-2" href="https://gestornormativo.creg.gov.co/gestor/entorno/docs/resolucion_creg_101-35_2024.htm" target="_blank" rel="noopener">CREG 101 035 de 2024</a>.</p>
      </div>
      <svg viewBox="-150 -40 640 500" class="mx-auto w-full max-w-xl" role="img" :aria-label="t('vaso.dibujo', { n: reactiva })">
        <defs><clipPath id="vaso-dentro"><path :d="`M60 ${BORDE} L82 ${FONDO} H258 L280 ${BORDE} V-60 H60Z`" /></clipPath><linearGradient id="vaso-oro" x2="0" y2="1"><stop stop-color="#e9971f" /><stop offset="1" stop-color="#c96f10" /></linearGradient></defs>
        <!-- asa -->
        <path d="M274 170H318Q352 170 352 204V300Q352 334 318 334H266" fill="none" stroke="#fff" stroke-width="22" opacity=".85" />
        <path :d="`M52 ${BORDE} L76 ${FONDO + 12} H264 L288 ${BORDE}Z`" fill="#fff" opacity=".55" />
        <g clip-path="url(#vaso-dentro)">
          <rect x="50" :y="Math.max(tope, BORDE)" width="240" :height="Math.max(0, FONDO - CERVEZA - Math.max(tope, BORDE) + 2)" fill="#fffdf4" />
          <rect x="50" :y="FONDO - CERVEZA" width="240" :height="CERVEZA" fill="url(#vaso-oro)" />
          <g class="burbujas" fill="#fff" opacity=".55"><circle v-for="i in 9" :key="i" :cx="86 + (i * 47) % 170" :cy="FONDO - 8" :r="3 + i % 3" :style="{ '--i': i }" /></g>
        </g>
        <!-- espuma que se sale -->
        <g v-if="pasa" fill="#fffdf4">
          <path :d="`M50 ${BORDE + 10} V${BORDE - 4} Q42 ${tope + 14} 90 ${tope + 12} Q112 ${tope - 14} 152 ${tope + 4} Q186 ${tope - 20} 216 ${tope + 6} Q262 ${tope - 8} 284 ${tope + 26} Q298 ${BORDE - 10} 290 ${BORDE + 10}Z`" />
          <path :d="`M44 ${BORDE - 2} Q36 ${BORDE + 60 * derrame} 47 ${BORDE + 20 + 150 * derrame} Q60 ${BORDE + 34 + 160 * derrame} 68 ${BORDE + 10 + 120 * derrame} L72 ${BORDE - 2}Z`" /><path :d="`M232 ${BORDE - 2} Q230 ${BORDE + 40 * derrame} 240 ${BORDE + 12 + 90 * derrame} Q254 ${BORDE + 26 + 96 * derrame} 264 ${BORDE + 8 + 70 * derrame} L268 ${BORDE - 2}Z`" />
        </g>
        <path :d="`M52 ${BORDE} L76 ${FONDO + 12} H264 L288 ${BORDE}`" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" />
        <!-- etiquetas -->
        <g class="etiqueta" fill="#1f2b4e" stroke="#1f2b4e"><path :d="`M40 ${BORDE}H-20`" stroke-width="2.5" /><text x="-28" :y="BORDE - 5" text-anchor="end">{{ t('vaso.limite') }}</text><text x="-28" :y="BORDE + 19" text-anchor="end" class="b">50</text>
          <text x="170" y="332" text-anchor="middle" class="b" style="fill: #fff">{{ t('vaso.util') }}</text><text x="170" y="358" text-anchor="middle" style="fill: #fff">100 kWh</text>
          <text x="170" :y="Math.min(FONDO - CERVEZA - 14, (tope + FONDO - CERVEZA) / 2 + 9)" text-anchor="middle" class="b" :opacity="reactiva > 14 ? 1 : 0">{{ t('vaso.espuma', { n: reactiva }) }}</text></g>
      </svg>
    </div>
  </section>
</template>

<style scoped>
.etiqueta text { stroke: none; font: 400 19px var(--font-sans); } .etiqueta .b { font-weight: 600; font-size: 22px; }
@media (prefers-reduced-motion: no-preference) { .burbujas circle { animation: subir 3.2s linear infinite; animation-delay: calc(var(--i) * -0.71s); } }
@keyframes subir { to { transform: translateY(-190px); opacity: 0; } }
</style>
