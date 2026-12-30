<script setup lang="ts">
const { t } = useI18n()
const F = '/media/servicios-imagenes/paneles/'
// Fallas dibujadas sobre la foto, en porcentaje. `tramos`: corriente que aún entrega cada tercio del panel.
const FALLAS = [
  { id: 'celda', x: 53.1, y: 68.7, tramos: [1, 1, 0.72] }, { id: 'tercio', x: 36.8, y: 33.2, tramos: [1, 1, 0] }, { id: 'apagado', x: 80.5, y: 44.3, tramos: [0, 0, 0] },
] as const
const pos = reactive({ x: 22, y: 78 })
const halladas = ref<string[]>([])
const cual = ref<(typeof FALLAS)[number]['id']>()
const falla = computed(() => FALLAS.find((f) => f.id === cual.value))
const marco = useTemplateRef<HTMLElement>('marco')
const RAZON = 1140 / 960
function apuntar(x: number, y: number) {
  pos.x = limitar(x, 0, 100); pos.y = limitar(y, 0, 100)
  for (const f of FALLAS) if (Math.hypot(f.x - pos.x, (f.y - pos.y) / RAZON) < 7 && cual.value !== f.id) { cual.value = f.id; if (!halladas.value.includes(f.id)) halladas.value.push(f.id) }
}
let toma = false
function desde(e: PointerEvent) { const r = marco.value!.getBoundingClientRect(); apuntar((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100) }
const agarrar = (e: PointerEvent) => { toma = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
const mover = (e: PointerEvent) => { if (e.pointerType === 'mouse' || toma) desde(e) }
function teclas(e: KeyboardEvent) {
  const d = ({ ArrowRight: [3, 0], ArrowLeft: [-3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] } as Record<string, number[]>)[e.key]
  if (d) { e.preventDefault(); apuntar(pos.x + d[0]!, pos.y + d[1]!) }
}
function ir(f: (typeof FALLAS)[number]) { cual.value = f.id; if (!halladas.value.includes(f.id)) halladas.value.push(f.id); pos.x = f.x; pos.y = f.y }

// Curva corriente-voltaje: tres tercios en serie; el que no alcanza la corriente se salta por su diodo.
function curva(tramos: readonly number[]) {
  const pts: string[] = []
  for (let k = 0; k <= 200; k++) {
    const i = 1 - (1 - k / 200) ** 2 * 1 // más puntos cerca del máximo
    const v = tramos.reduce((s, isc) => s + (i < isc ? 17 + 1.35 * Math.log(1 - i / isc) : -0.5), 0)
    if (v < 0) break
    pts.push(`${(60 + v / 51 * 400).toFixed(1)},${(250 - i * 190).toFixed(1)}`)
    if (k === 200) break
  }
  const fin = Math.max(...tramos)
  if (fin) pts.push(`60,${250 - fin * 190}`)
  return pts.join(' ')
}
const sana = curva([1, 1, 1])
const medida = computed(() => (falla.value ? (falla.value.tramos.some(Boolean) ? curva(falla.value.tramos) : '60,248 460,248') : sana))
</script>

<template>
  <section class="sobre-oscuro overflow-hidden bg-noche-hondo py-20 text-white lg:py-28" aria-labelledby="t-termica">
    <div class="marco">
      <h2 id="t-termica" class="titulo-panel max-w-[16ch]">{{ t('termica.titulo') }}</h2>
      <p class="mt-3 max-w-2xl text-lg text-cielo-100">{{ t('termica.bajada') }}</p>
      <div class="mt-10 grid gap-8 lg:grid-cols-[7fr_5fr] lg:gap-14">
        <div>
          <div ref="marco" class="escena" :style="{ '--x': `${pos.x}%`, '--y': `${pos.y}%` }" @pointermove="mover" @pointerdown="desde">
            <NuxtImg format="webp" :src="`${F}techo-maxitienda.jpg`" :alt="t('termica.foto')" width="1140" height="960" sizes="xs:420px md:768px lg:1024px" loading="lazy" draggable="false" />
            <NuxtImg format="webp" :src="`${F}techo-termico.jpg`" alt="" width="1140" height="960" sizes="xs:420px md:768px lg:1024px" loading="lazy" draggable="false" class="calor" />
            <span v-for="f in FALLAS.filter((x) => halladas.includes(x.id))" :key="f.id" class="marca" :style="{ left: `${f.x}%`, top: `${f.y}%` }" aria-hidden="true" />
            <button type="button" class="lente" :aria-label="t('termica.mover')" @pointerdown="agarrar" @pointerup="toma = false" @pointercancel="toma = false" @keydown="teclas"><span /></button>
          </div>
          <p class="mt-3 text-sm text-cielo-200">{{ t('termica.nota') }}</p>
        </div>
        <div class="flex min-w-0 flex-col">
          <p class="text-2xl font-semibold tracking-tight text-sol-claro" aria-live="polite">{{ t(halladas.length === 3 ? 'termica.todas' : 'termica.van', { n: halladas.length }) }}</p>
          <div class="mt-4 grid grid-cols-3 gap-2"><button v-for="(f, i) in FALLAS" :key="f.id" type="button" class="min-h-14 cursor-pointer rounded-xl px-2 text-[0.9375rem] leading-tight font-medium transition-colors" :class="cual === f.id ? 'bg-sol text-noche' : 'bg-noche hover:bg-cielo-800'" :aria-pressed="cual === f.id" @click="ir(f)">{{ halladas.includes(f.id) ? t(`termica.f.${f.id}.corto`) : t('termica.pista', { n: i + 1 }) }}</button></div>
          <div class="mt-6 min-h-[11rem] lg:min-h-[9.5rem]" aria-live="polite"><h3 class="text-2xl">{{ t(falla ? `termica.f.${falla.id}.titulo` : 'termica.sano') }}</h3><p class="mt-2 text-lg">{{ t(falla ? `termica.f.${falla.id}.texto` : 'termica.sanoT') }}</p></div>
          <figure class="mt-6 rounded-2xl bg-noche p-4 md:p-5">
            <figcaption class="font-medium">{{ t('termica.curva') }}</figcaption>
            <svg viewBox="0 0 480 292" class="mt-2 w-full" role="img" :aria-label="t(falla ? `termica.f.${falla.id}.curva` : 'termica.curvaSana')">
              <path d="M60 30V250H468" fill="none" stroke="#8794b3" stroke-width="2" /><text x="264" y="282" text-anchor="middle">{{ t('termica.voltaje') }}</text><text transform="translate(36 142) rotate(-90)" text-anchor="middle">{{ t('termica.corriente') }}</text>
              <polyline :points="sana" fill="none" stroke="#dceaf8" stroke-width="2.5" stroke-dasharray="3 8" stroke-linecap="round" /><polyline :key="cual" :points="medida" class="traza" pathLength="1" fill="none" :stroke="falla ? '#ff8a5c' : '#ffd84a'" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" />
            </svg>
            <p class="text-[0.9375rem] leading-snug text-cielo-100">{{ t(falla ? `termica.f.${falla.id}.curva` : 'termica.curvaSana') }}</p>
          </figure>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.escena { --r: 17%; position: relative; overflow: hidden; aspect-ratio: 1140 / 960; border-radius: 1.5rem; user-select: none; container-type: inline-size; }
.escena img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.calor { clip-path: circle(17cqw at var(--x) var(--y)); }
.lente { position: absolute; left: var(--x); top: var(--y); width: 34cqw; height: 34cqw; translate: -50% -50%; border-radius: 50%; border: 4px solid #fff; box-shadow: 0 0 0 3px var(--color-noche-hondo), 0 1rem 2.5rem rgb(0 0 0 / 0.5); cursor: none; touch-action: none; }
.lente:focus-visible { border-radius: 50%; }
.lente span { position: absolute; inset: calc(50% - 0.8rem); background: linear-gradient(#fff, #fff) center / 2px 100% no-repeat, linear-gradient(#fff, #fff) center / 100% 2px no-repeat; }
.marca { position: absolute; width: 2.4rem; height: 2.4rem; margin: -1.2rem; border-radius: 0.4rem; border: 3px solid var(--color-sol-claro); box-shadow: 0 0 0 2px var(--color-noche-hondo); }
text { fill: #dceaf8; font: 400 17px var(--font-sans); }
@media (prefers-reduced-motion: no-preference) { .traza { stroke-dasharray: 1; animation: trazar 0.9s ease-out; } }
@keyframes trazar { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
</style>
