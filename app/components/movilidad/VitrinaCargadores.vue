<script setup lang="ts">
const { t } = useI18n()
const M = '/media/servicios-imagenes/movilidad-electrica/instalados/'
const TIPOS = ['todas', 'pared', 'portatil', 'parqueadero', 'negocio', 'obra'] as const
type Tipo = (typeof TIPOS)[number]
interface Foto { id: string; tipo: Tipo; w: number; h: number }
const FOTOS: Foto[] = [
  { id: 'carro-conectado', tipo: 'pared', w: 890, h: 1187 },
  { id: 'evinka-cerca', tipo: 'pared', w: 899, h: 1349 },
  { id: 'volvo-parqueadero', tipo: 'parqueadero', w: 720, h: 960 },
  { id: 'conexion-juicebox', tipo: 'obra', w: 900, h: 1350 },
  { id: 'carga-aqui', tipo: 'negocio', w: 1200, h: 1250 },
  { id: 'celsia-entrada', tipo: 'pared', w: 1496, h: 1496 },
  { id: 'portatil-pantalla', tipo: 'portatil', w: 780, h: 975 },
  { id: 'tecnico-soporte', tipo: 'obra', w: 721, h: 1080 },
  { id: 'enel-x-ladrillo', tipo: 'pared', w: 960, h: 1280 },
  { id: 'celsia-luz-verde', tipo: 'pared', w: 1600, h: 1600 },
  { id: 'parqueadero-edificio', tipo: 'parqueadero', w: 850, h: 1133 },
  { id: 'pared-jardin', tipo: 'pared', w: 1200, h: 900 },
  { id: 'centro-revision', tipo: 'negocio', w: 770, h: 1027 },
  { id: 'evinka-tablero', tipo: 'pared', w: 899, h: 1100 },
  { id: 'tablero-azul', tipo: 'obra', w: 587, h: 929 },
  { id: 'portatil-toma', tipo: 'portatil', w: 721, h: 1080 },
  { id: 'celsia-medidor', tipo: 'pared', w: 720, h: 900 },
  { id: 'muro-celsia', tipo: 'negocio', w: 607, h: 1080 },
  { id: 'celsia-fachada', tipo: 'pared', w: 600, h: 750 },
  { id: 'ajuste-juicebox', tipo: 'obra', w: 599, h: 929 },
]
const tipo = ref<Tipo>('todas')
const de = (c: Tipo) => (c === 'todas' ? FOTOS : FOTOS.filter((f) => f.tipo === c))
const lista = computed(() => de(tipo.value))
const ultima = computed(() => lista.value.length - 1)
const pos = ref(0) // posición en el cable: 1.5 es a mitad de camino entre la segunda y la tercera
const activa = computed(() => Math.min(ultima.value, Math.round(pos.value)))
const libre = ref(false) // mientras se arrastra, la tira no se ajusta sola a cada foto
const tira = useTemplateRef<HTMLElement>('tira')

const centros = () => { const c = tira.value!; return [...c.children].map((li) => (li as HTMLElement).offsetLeft + (li as HTMLElement).offsetWidth / 2 - c.clientWidth / 2) }
const suave = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth') as ScrollBehavior
function ir(i: number, behavior = suave()) {
  const x = centros()[Math.max(0, Math.min(ultima.value, i))]
  if (x !== undefined) tira.value!.scrollTo({ left: x, behavior })
}
let cuadro = 0
function alDeslizar() {
  cuadro ||= requestAnimationFrame(() => {
    cuadro = 0
    if (!tira.value) return
    const c = centros(); const x = tira.value.scrollLeft
    const i = c.findIndex((v) => v > x)
    if (i === 0) pos.value = 0
    else if (i < 0) pos.value = ultima.value
    else pos.value = i - 1 + (x - c[i - 1]!) / (c[i]! - c[i - 1]!)
  })
}
function conCable(e: Event) {
  libre.value = true
  const v = Number((e.target as HTMLInputElement).value); const c = centros(); const i = Math.min(ultima.value, Math.floor(v))
  tira.value!.scrollLeft = c[i]! + ((c[i + 1] ?? c[i]!) - c[i]!) * (v - i)
}
function soltar(destino = activa.value) {
  if (!libre.value) return
  ir(destino)
  setTimeout(() => { libre.value = false }, 450) // el ajuste vuelve cuando la foto ya está centrada
}
function teclas(e: KeyboardEvent) {
  const d = ({ ArrowRight: activa.value + 1, ArrowUp: activa.value + 1, ArrowLeft: activa.value - 1, ArrowDown: activa.value - 1, Home: 0, End: ultima.value } as Record<string, number>)[e.key]
  if (d === undefined) return
  e.preventDefault(); ir(d)
}
// Empieza con fotos a ambos lados, no con la primera junto a un vacío.
const entrada = () => { const i = Math.min(2, Math.floor(ultima.value / 2)); ir(i, 'instant'); pos.value = i }
async function filtrar(c: Tipo) { tipo.value = c; await nextTick(); entrada() }

// Con el dedo se desliza de forma nativa; con el mouse, se arrastra.
let arrastrado = false
let agarre: { x: number; desde: number; movido: boolean } | undefined
function agarrar(e: PointerEvent) { arrastrado = false; if (e.pointerType === 'mouse' && e.button === 0) agarre = { x: e.clientX, desde: tira.value!.scrollLeft, movido: false } }
function arrastrar(e: PointerEvent) {
  if (!agarre) return
  const d = e.clientX - agarre.x
  if (!agarre.movido && Math.abs(d) < 6) return
  agarre.movido = libre.value = true
  tira.value!.scrollLeft = agarre.desde - d
}
function dejar(e: PointerEvent) {
  if (!agarre) return
  const d = e.clientX - agarre.x
  arrastrado = agarre.movido
  agarre = undefined
  if (arrastrado) { const c = centros(); const x = tira.value!.scrollLeft - Math.sign(d) * 60; soltar(c.reduce((m, v, i) => (Math.abs(v - x) < Math.abs(c[m]! - x) ? i : m), 0)) }
}
function tocar(i: number) { if (!arrastrado) ir(i); arrastrado = false }
onMounted(() => { entrada(); addEventListener('pointermove', arrastrar); addEventListener('pointerup', dejar); addEventListener('pointercancel', dejar) })
onBeforeUnmount(() => { removeEventListener('pointermove', arrastrar); removeEventListener('pointerup', dejar); removeEventListener('pointercancel', dejar); cancelAnimationFrame(cuadro) })
</script>

<template>
  <section class="overflow-hidden pt-8 pb-20 lg:pb-28" aria-labelledby="t-vitrina">
    <div class="marco">
      <h2 id="t-vitrina" class="text-[clamp(1.9rem,3vw,2.75rem)] tracking-tighter">{{ t('movilidad.vitrina') }}</h2>
      <p class="mt-3 text-lg">{{ t('movilidad.vitrinaT') }}</p>
      <div role="group" :aria-label="t('movilidad.filtrar')" class="filtros -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:flex-wrap md:px-0">
        <button
          v-for="c in TIPOS" :key="c" type="button" :aria-pressed="tipo === c"
          class="min-h-11 shrink-0 cursor-pointer rounded-full px-4 font-medium transition-colors" :class="tipo === c ? 'bg-noche text-white' : 'bg-bruma hover:bg-cielo-100'" @click="filtrar(c)"
        >{{ t(`movilidad.filtros.${c}`) }} <span class="ml-1 text-sm" :class="tipo === c ? 'text-sol-claro' : 'text-[#56627f]'">{{ de(c).length }}</span></button>
      </div>
    </div>

    <ul ref="tira" tabindex="0" :aria-label="t('movilidad.vitrina')" class="tira relative mt-6 flex cursor-grab items-center gap-3 overflow-x-auto py-6 select-none active:cursor-grabbing md:gap-5" :class="{ libre }" @scroll.passive="alDeslizar" @pointerdown="agarrar" @keydown="teclas">
      <li v-for="(f, i) in lista" :key="f.id" class="shrink-0" :style="{ '--r': f.w / f.h }" @click="tocar(i)">
        <figure class="size-full overflow-hidden rounded-3xl bg-bruma">
          <NuxtImg
            format="webp" :src="`${M}${f.id}.jpg`" :alt="t(`movilidad.fotos.${f.id}`)" :width="f.w" :height="f.h"
            sizes="xs:420px md:640px" :loading="i > 2 ? 'lazy' : 'eager'" draggable="false" class="size-full object-cover"
          />
        </figure>
      </li>
    </ul>

    <div class="marco">
      <p class="mx-auto min-h-[3.2em] max-w-xl text-center text-lg leading-snug font-medium md:min-h-[1.6em] md:text-xl" aria-live="polite">{{ t(`movilidad.fotos.${lista[activa]!.id}`) }}</p>
      <div class="mx-auto mt-4 grid max-w-3xl grid-cols-[auto_1fr_auto] items-center gap-3 md:gap-5">
        <button type="button" class="paso" :aria-label="t('galeria.anterior')" :disabled="activa === 0" @click="ir(activa - 1)"><UIcon name="i-lucide-chevron-left" class="size-6" /></button>
        <input
          type="range" class="cable" min="0" :max="ultima" step="0.01" :value="pos" :style="{ '--p': ultima ? pos / ultima : 0 }" :aria-label="t('movilidad.recorrer')"
          :aria-valuetext="t('galeria.titulo', { n: activa + 1, total: lista.length })" @input="conCable" @change="soltar()" @keydown="teclas"
        >
        <button type="button" class="paso" :aria-label="t('galeria.siguiente')" :disabled="activa === ultima" @click="ir(activa + 1)"><UIcon name="i-lucide-chevron-right" class="size-6" /></button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tira { --alto: min(27rem, 58svh); scroll-snap-type: x mandatory; scrollbar-width: none; padding-inline: 50vw; } /* el relleno permite centrar la primera y la última */
.filtros { scrollbar-width: none; }
.tira::-webkit-scrollbar, .filtros::-webkit-scrollbar { display: none; }
.tira.libre { scroll-snap-type: none; }
.tira li { width: min(var(--alto) * var(--r), 80vw); height: var(--alto); scroll-snap-align: center; view-timeline: --foto inline; }
.paso { display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 99px; background: var(--color-bruma); cursor: pointer; transition: background-color 0.15s; }
.paso:hover:not(:disabled) { background: var(--color-sol); }
.paso:disabled { opacity: 0.4; cursor: default; }
@media (min-width: 64rem) { .tira { --alto: min(34rem, 50svh); } }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .tira figure { animation: girar linear both; animation-timeline: --foto; }
} }
@keyframes girar {
  0% { transform: perspective(60rem) rotateY(-42deg) scale(0.74); }
  42%, 58% { transform: perspective(60rem) rotateY(0deg) scale(1); }
  100% { transform: perspective(60rem) rotateY(42deg) scale(0.74); }
}
</style>
