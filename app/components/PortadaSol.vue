<script setup lang="ts">
const { t, locale } = useI18n()
const INICIO = 7
const REPOSO = 10.5
const FOTO = '/media/proyectos/don-pollo/portada-galpones.webp'

const hora = ref(INICIO) // la que se ve
const tocado = ref(false)
const arrastrando = ref(false)
const conLuz = ref(false)
const seccion = useTemplateRef('seccion')
const arco = useTemplateRef('arco')
const lienzo = useTemplateRef('lienzo')
const sol = useTemplateRef('sol')

const x = computed(() => ((hora.value - SALIDA) / (PUESTA - SALIDA)) * 100)
const pot = computed(() => potencia(hora.value))
const pct = computed(() => Math.round(pot.value * 100))
const curva = trazoCurva()
const marcas = [6, 9, 12, 15, 18]
const corta = (h: number) => (locale.value === 'en' ? `${h > 12 ? h - 12 : h} ${h < 12 ? 'a.m.' : 'p.m.'}` : `${h > 12 ? h - 12 : h} ${h < 12 ? 'a. m.' : h === 12 ? 'm.' : 'p. m.'}`)
const horaTexto = computed(() => (locale.value === 'en' ? textoHora(hora.value).replace('a. m.', 'a.m.').replace(/p\. m\.|m\.$/, 'p.m.').replace('a.p.m.', 'a.m.') : textoHora(hora.value)))

let luz: Awaited<ReturnType<typeof crearLuz>> = null
let desmontado = false
let cuadro = 0
let medidas: { ancho: number; alto: number; arco: { x: number; y: number; w: number; h: number }; foto: { y: number; alto: number }; posX: number; posY: number } | null = null

function medir() {
  const s = seccion.value; const a = arco.value; const img = s?.querySelector<HTMLImageElement>('.foto')
  if (!s || !a || !img) return
  const [posX = 50, posY = 50] = getComputedStyle(img).objectPosition.split(' ').map(Number.parseFloat)
  medidas = {
    ancho: s.clientWidth, alto: s.clientHeight,
    arco: { x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight },
    foto: { y: img.offsetTop, alto: img.offsetHeight },
    posX: posX / 100, posY: posY / 100,
  }
}
function pintar() {
  cuadro = 0
  if (!luz || !medidas) return
  const { arco: a } = medidas
  luz.dibujar({ ...medidas, cielo: a.y + a.h, sol: { x: a.x + (a.w * x.value) / 100, y: a.y + a.h * (1 - pot.value) }, altura: alturaSol(hora.value), potencia: pot.value })
}
const pedirCuadro = () => { cuadro ||= requestAnimationFrame(pintar) }
watch(hora, pedirCuadro)

// Transición de la hora mostrada hacia la hora pedida
let animacion = 0
function irA(destino: number, ms: number) {
  cancelAnimationFrame(animacion)
  if (!ms || matchMedia('(prefers-reduced-motion: reduce)').matches) { hora.value = destino; return }
  const desde = hora.value; const t0 = performance.now()
  const paso = (ahora: number) => {
    const p = limitar((ahora - t0) / ms, 0, 1)
    hora.value = desde + (destino - desde) * (1 - (1 - p) ** 3)
    if (p < 1) animacion = requestAnimationFrame(paso)
  }
  animacion = requestAnimationFrame(paso)
}

const horaEn = (cx: number) => {
  const r = arco.value!.getBoundingClientRect()
  return SALIDA + limitar((cx - r.left) / r.width, 0, 1) * (PUESTA - SALIDA)
}
function bajar(e: PointerEvent) {
  if (e.button) return
  tocado.value = arrastrando.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  // Tocar la curva lleva el sol hasta ahí; agarrar el sol no lo mueve.
  if (!sol.value!.contains(e.target as Node)) irA(horaEn(e.clientX), 350)
  else cancelAnimationFrame(animacion)
}
function mover(e: PointerEvent) {
  if (!arrastrando.value) return
  cancelAnimationFrame(animacion)
  hora.value = horaEn(e.clientX)
}
function tecla(e: KeyboardEvent) {
  const paso = 1 / 6
  const h = Math.round(hora.value * 6) / 6
  const destinos: Record<string, number> = { ArrowRight: h + paso, ArrowUp: h + paso, ArrowLeft: h - paso, ArrowDown: h - paso, PageUp: h + 1, PageDown: h - 1, Home: SALIDA, End: PUESTA }
  if (!(e.key in destinos)) return
  e.preventDefault()
  tocado.value = true
  irA(limitar(destinos[e.key]!, SALIDA, PUESTA), 0)
}

let observador: ResizeObserver | undefined
onMounted(async () => {
  const img = seccion.value!.querySelector<HTMLImageElement>('.foto')!
  await img.decode().catch(() => {})
  // Primero la página; el efecto se prepara cuando el navegador queda libre.
  if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }))
  await new Promise<unknown>((r) => ('requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 200)))
  if (!lienzo.value) return
  const nueva = await crearLuz(lienzo.value, img).catch(() => null)
  if (desmontado) { nueva?.soltar(); return }
  luz = nueva
  medir()
  pintar()
  conLuz.value = !!luz
  observador = new ResizeObserver(() => { medir(); pedirCuadro() })
  observador.observe(seccion.value!)
  if (!tocado.value) irA(REPOSO, 2600)
})
onBeforeUnmount(() => { desmontado = true; cancelAnimationFrame(cuadro); cancelAnimationFrame(animacion); observador?.disconnect(); luz?.soltar() })
</script>

<template>
  <section ref="seccion" class="portada sobre-oscuro" aria-labelledby="titular">
    <NuxtPicture format="avif" legacy-format="webp" :src="FOTO" :alt="t('portada.fotoAlt')" width="3840" height="2160" sizes="xs:800px sm:1024px lg:1920px" quality="65" :preload="{ fetchPriority: 'high' }" loading="eager" :img-attrs="{ class: ['foto', { apagada: !conLuz }], fetchpriority: 'high' }" />
    <canvas ref="lienzo" class="lienzo" :class="{ lista: conLuz }" aria-hidden="true" />

    <div class="titular">
      <h1 id="titular"><span>{{ t('portada.titulo1') }}</span> <span>{{ t('portada.titulo2') }}</span></h1>
      <p>{{ t('portada.bajada') }}</p>
      <div class="acciones">
        <a class="boton" href="#cotizar">{{ t('cta.cotizar') }}</a>
        <a class="boton boton-linea" href="#proyectos">{{ t('cta.proyectos') }}</a>
      </div>
    </div>

    <div ref="arco" class="arco" :class="{ arrastrando }" @pointerdown="bajar" @pointermove="mover" @pointerup="arrastrando = false" @pointercancel="arrastrando = false">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><clipPath id="hasta-ahora"><rect x="0" y="-5" :width="x" height="110" /></clipPath></defs>
        <path :d="curva" class="curva" />
        <g clip-path="url(#hasta-ahora)">
          <path :d="`${curva}L100 100L0 100Z`" class="acumulada" />
          <path :d="curva" class="curva recorrida" />
        </g>
      </svg>
      <ol class="horas" aria-hidden="true"><li v-for="h in marcas" :key="h" :style="{ left: `${((h - 6) / 12) * 100}%` }">{{ corta(h) }}</li></ol>
      <div
        ref="sol" class="sol" role="slider" tabindex="0" :style="{ left: `${x}%`, top: `${100 - pot * 100}%` }"
        :aria-label="t('portada.solEtiqueta')" aria-valuemin="6" aria-valuemax="18" :aria-valuenow="Math.round(hora * 100) / 100"
        :aria-valuetext="t('portada.solValor', { hora: horaTexto, pct })" @keydown="tecla"
      >
        <strong>{{ pct }}&nbsp;%</strong>
        <span class="hora" :class="{ arriba: pot < 0.15, lado: pot > 0.8 }">{{ horaTexto }}</span>
        <span v-if="!tocado" class="pista">{{ t('portada.pista') }}</span>
      </div>
    </div>

    <div class="pie">
      <div class="marco">
        <p class="granja"><strong>{{ t('portada.granja') }}</strong> {{ t('portada.granjaDatos') }}</p>
        <p class="nota">{{ t('portada.nota') }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
picture { display: contents; }
.portada {
  --cielo: clamp(25rem, 60svh, 42rem);
  position: relative; isolation: isolate; overflow: hidden; color: #fff;
  height: calc(var(--cielo) + min(64vw, 78svh));
  background: linear-gradient(#1f2b4e, #45426a calc(var(--cielo) * 0.75), #d98a5b var(--cielo));
}
:deep(.foto) {
  position: absolute; z-index: -2; left: 0; top: calc(var(--cielo) - 1rem); width: 100%; height: calc(100% - var(--cielo) + 1rem);
  max-width: none; object-fit: cover; object-position: 50% 45%;
}
:deep(.foto.apagada) { filter: brightness(0.6) sepia(0.2); mask-image: linear-gradient(transparent, #000 5rem); }
.lienzo { position: absolute; z-index: -1; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 0.4s; pointer-events: none; }
.lienzo.lista { opacity: 1; }

.arco { position: absolute; left: 5%; right: 5%; top: 7.5rem; height: calc(var(--cielo) - 7.5rem); touch-action: pan-y; cursor: pointer; }
.arco svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.curva { fill: none; stroke: rgb(255 255 255 / 0.55); stroke-width: 2; stroke-dasharray: 2 7; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.recorrida { stroke: var(--color-sol-claro); stroke-width: 3; stroke-dasharray: none; }
.acumulada { fill: var(--color-sol-claro); opacity: 0.13; }

.horas li { position: absolute; top: calc(100% + 0.6rem); translate: -50% 0; padding: 0.1rem 0.55rem; border-radius: 99px; background: rgb(31 43 78 / 0.8); font-size: 0.875rem; font-weight: 500; white-space: nowrap; }

.sol {
  position: absolute; width: 5.25rem; height: 5.25rem; margin: -2.625rem; display: grid; place-items: center; border-radius: 50%;
  background: radial-gradient(circle at 50% 45%, #fff1b0, var(--color-sol-claro) 45%, var(--color-sol)); color: var(--color-noche);
  box-shadow: 0 0 0 0.6rem rgb(255 216 74 / 0.22), 0 0 4rem 0.8rem rgb(255 216 74 / 0.5); cursor: grab; user-select: none;
}
.sol:focus-visible { outline: 3px solid #fff; outline-offset: 0.8rem; border-radius: 50%; }
.arrastrando, .arrastrando .sol { cursor: grabbing; }
.sol strong { font-size: 1.4rem; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.hora, .pista { position: absolute; white-space: nowrap; font-weight: 600; color: #fff; text-shadow: 0 1px 8px rgb(21 30 57 / 0.75); pointer-events: none; }
.hora { top: calc(100% + 0.8rem); padding: 0.15rem 0.7rem; border-radius: 99px; background: rgb(31 43 78 / 0.88); text-shadow: none; font-size: 0.9375rem; font-variant-numeric: tabular-nums; }
.hora.lado { top: auto; left: calc(100% + 1rem); }
.hora.arriba { top: auto; bottom: calc(100% + 0.8rem); }
.pista { right: calc(100% + 1.2rem); }

.titular {
  position: absolute; z-index: 1; left: 50%; translate: -50% 0; bottom: calc(100% - var(--cielo) + 2.2rem); width: max-content; max-width: 92%;
  display: flex; flex-direction: column; align-items: center; text-align: center; pointer-events: none;
}
.titular a { pointer-events: auto; }
h1 { font-size: clamp(2.1rem, min(3.9vw, 6.6svh), 4rem); font-weight: 600; line-height: 1.08; letter-spacing: -0.035em; text-shadow: 0 1px 24px rgb(21 30 57 / 0.35); }
h1 span { display: block; }
.titular p { margin-top: 0.9rem; font-size: clamp(1rem, 1.3vw, 1.2rem); font-weight: 400; text-shadow: 0 1px 10px rgb(21 30 57 / 0.55); }
.acciones { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; margin-top: 1.4rem; }

.pie { position: absolute; inset: auto 0 0; padding: 7rem 0 1.75rem; background: linear-gradient(transparent, rgb(21 30 57 / 0.88) 65%); pointer-events: none; }
.pie .marco { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 0.5rem 2rem; }
.granja { font-size: 1.125rem; }
.granja strong { display: block; font-weight: 600; }
.nota { font-size: 0.875rem; }

@media (max-width: 63.99rem) {
  /* En pantallas angostas el titular no cabe dentro del arco: va encima. */
  .portada { --cielo: 40rem; height: calc(var(--cielo) + 31rem); }
  .titular { bottom: auto; top: 6rem; width: 100%; padding-inline: 1.25rem; max-width: 36rem; }
  .titular p { max-width: 22rem; }
  .arco { left: 11%; right: 11%; top: 28.5rem; height: 11.5rem; }
  :deep(.foto) { object-position: 69% 45%; }
  .sol { width: 4.5rem; height: 4.5rem; margin: -2.25rem; }
  .sol strong { font-size: 1.2rem; }
  .pista { right: auto; bottom: calc(100% + 0.9rem); }
  .horas li:nth-child(even) { display: none; }
}
</style>
