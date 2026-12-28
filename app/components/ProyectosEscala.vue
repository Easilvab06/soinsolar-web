<script setup lang="ts">
const { t } = useI18n()
const idioma = useIdioma()
const localePath = useLocalePath()
interface Destacado { clave: string; nombre: string; lugar: string; paneles: number; kwp: number; extra: string; aliado?: string; url?: string; foto?: string; alt?: string }
// Cifras del encargo, verificadas contra la ficha de cada proyecto cuando la ficha las trae.
const base: Destacado[] = [
  { clave: 'casa', nombre: t('destacados.casa'), lugar: t('destacados.residencial'), paneles: 20, kwp: 11.6, extra: t('proyectos.ahorro', { valor: t('destacados.v1') }), url: '/sistemas-solares-tecnologia-inyeccion-a-la-red/proyecto-residencial-con-paneles-solares-11-6-kwp-y-ahorro-de-1-300-000-mensuales', foto: '/media/imagenes/residencial/dji-0295.jpg', alt: t('destacados.altCasa') },
  { clave: 'oxxo', nombre: 'OXXO CEDI', lugar: 'Dosquebradas, Risaralda', paneles: 149, kwp: 93.87, extra: t('proyectos.ahorroMas', { valor: t('destacados.v9') }), aliado: 'Celsia', url: '/proyectos/oxxo-dosquebradas-ahorra-mas-de-9-millones-al-mes-con-energia-solar', foto: '/media/imagenes/oxxo-risaralda/risaralda-08-diagonal-fachada.jpg', alt: t('destacados.altOxxo') },
  { clave: 'kart', nombre: 'Kart Racing', lugar: 'Cúcuta, Norte de Santander', paneles: 385, kwp: 231, extra: t('proyectos.ahorroMas', { valor: t('destacados.v20') }), url: '/sistemas-solares-tecnologia-inyeccion-a-la-red/proyecto-solar-kart-racing-cucuta-sistema-fotovoltaico-de-231-kwp', foto: '/media/proyectos/cars-cucuta/006.jpg', alt: t('destacados.altKart') },
  { clave: 'pollo', nombre: t('destacados.pollo'), lugar: 'Montenegro, Quindío', paneles: 918, kwp: 542.36, extra: t('proyectos.baterias', { n: '645' }), url: '/proyectos/proyecto-fotovoltaico-don-pollo-en-montenegro-quindio-542-36-kwp', foto: '/media/proyectos/don-pollo/captura-de-pantalla-2026-08-12-110733.png', alt: t('destacados.altPollo') },
]
// En inglés, cada proyecto enlaza a su ficha traducida.
const { data: enlaces } = await useAsyncData(`destacados-${idioma.value}`, async () => {
  if (idioma.value === 'es') return null
  const es = await queryCollection('proyectos_es').select('url', 'traduccion').where('url', 'IN', base.map((b) => b.url!)).all()
  const en = await queryCollection('proyectos_en').select('url', 'slug').where('slug', 'IN', es.map((e) => e.traduccion ?? '')).all()
  return Object.fromEntries(es.map((e) => [e.url, en.find((x) => x.slug === e.traduccion)?.url]))
})
const lista = computed(() => base.map((b) => ({ ...b, url: enlaces.value ? enlaces.value[b.url!] : b.url })))

const activo = ref(base.length - 1)
const cuenta = ref(base[base.length - 1]!.paneles) // paneles encendidos ahora mismo
const seccion = useTemplateRef('seccion')
const pestanas = useTemplateRef<HTMLButtonElement[]>('pestanas')
let cuadro = 0
let turno: ReturnType<typeof setTimeout> | undefined
let vigia: IntersectionObserver | undefined
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function mostrar(i: number) {
  activo.value = i
  cancelAnimationFrame(cuadro)
  const desde = cuenta.value; const hasta = base[i]!.paneles
  if (quieto()) { cuenta.value = hasta; return }
  const inicio = performance.now()
  const paso = (ahora: number) => {
    const p = Math.min(1, Math.max(0, (ahora - inicio) / 1000))
    cuenta.value = Math.round(desde + (hasta - desde) * (1 - (1 - p) ** 3))
    if (p < 1) cuadro = requestAnimationFrame(paso)
  }
  cuadro = requestAnimationFrame(paso)
}
// La primera vez que se ve, recorre los cuatro proyectos de menor a mayor y se queda en el más grande.
function recorrer(i = 0) {
  mostrar(i)
  if (i < base.length - 1) turno = setTimeout(() => recorrer(i + 1), 1300)
}
function detener() { clearTimeout(turno); vigia?.disconnect() }
function elegir(i: number) { detener(); mostrar(i) }
function conTeclas(e: KeyboardEvent) {
  const n = base.length
  const destino = ({ ArrowRight: (activo.value + 1) % n, ArrowLeft: (activo.value + n - 1) % n, Home: 0, End: n - 1 } as Record<string, number>)[e.key]
  if (destino === undefined) return
  e.preventDefault()
  elegir(destino)
  pestanas.value?.[destino]?.focus()
}
onMounted(() => {
  const s = seccion.value
  if (!s || quieto() || s.getBoundingClientRect().top < innerHeight) return
  activo.value = 0; cuenta.value = 0
  vigia = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { vigia?.disconnect(); recorrer() } }, { rootMargin: '0px 0px -45% 0px' })
  vigia.observe(s)
})
onBeforeUnmount(() => { detener(); cancelAnimationFrame(cuadro) })
</script>

<template>
  <section id="proyectos" ref="seccion" class="proyectos diferida" aria-labelledby="t-proyectos">
    <div class="marco">
      <header>
        <h2 id="t-proyectos" class="titulo">{{ t('proyectos.titulo') }}</h2>
        <p>{{ t('proyectos.bajada') }}</p>
      </header>
      <div class="obra sobre-oscuro" @focusin="detener" @pointerdown="detener">
        <div class="escena">
          <article v-for="(p, i) in lista" :id="`obra-${p.clave}`" :key="p.clave" role="tabpanel" :aria-labelledby="`ver-${p.clave}`" :class="{ visible: i === activo }">
            <NuxtImg format="webp" :src="p.foto" :alt="p.alt" width="1600" height="900" fit="cover" sizes="xs:640px sm:900px lg:1280px" loading="lazy" />
            <div class="ficha">
              <h3><span class="sr-only">{{ t('proyectos.paneles', { n: p.paneles }) }}</span><span aria-hidden="true">{{ t('proyectos.paneles', { n: i === activo ? cuenta : p.paneles }) }}</span></h3>
              <div class="datos">
                <p class="nombre"><NuxtLink v-if="p.url" class="enlace" :to="p.url">{{ p.nombre }}</NuxtLink><template v-else>{{ p.nombre }}</template></p>
                <p>{{ p.lugar }}<template v-if="p.aliado">. {{ t('proyectos.con', { aliado: p.aliado }) }}</template></p>
                <p>{{ cifra(p.kwp, idioma) }} kWp. {{ p.extra }}.</p>
              </div>
            </div>
          </article>
        </div>
        <div class="selector" role="tablist" :aria-label="t('proyectos.elige')" @keydown="conTeclas">
          <button v-for="(p, i) in lista" :id="`ver-${p.clave}`" :key="p.clave" ref="pestanas" type="button" role="tab" :aria-selected="i === activo" :aria-controls="`obra-${p.clave}`" :tabindex="i === activo ? 0 : -1" @click="elegir(i)">
            <strong>{{ p.paneles }}</strong><span>{{ p.nombre }}</span>
          </button>
        </div>
        <CampoEncendido class="ancho" :total="918" :encendidos="cuenta" :filas="9" />
        <CampoEncendido class="angosto" :total="918" :encendidos="cuenta" :filas="17" />
      </div>
      <NuxtLink class="boton todos" :to="localePath('proyectos')">{{ t('proyectos.verTodos') }}</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.proyectos { background: var(--color-bruma); padding-block: clamp(4rem, 7vw, 6rem); }
header p { margin-top: 1rem; font-size: 1.125rem; max-width: 34rem; }
.obra { margin-top: 2rem; padding: 0.5rem; border-radius: 1.5rem; background: var(--color-noche-hondo); color: #fff; }
.escena { position: relative; isolation: isolate; display: grid; height: 24.5rem; overflow: hidden; border-radius: 1.1rem; }
article { grid-area: 1 / 1; position: relative; display: flex; align-items: flex-end; min-width: 0; min-height: 0; visibility: hidden; opacity: 0; transition: opacity 0.5s, visibility 0s 0.5s; }
article.visible { z-index: 1; visibility: visible; opacity: 1; transition: opacity 0.5s; }
article img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; scale: 1.07; transition: scale 1.8s cubic-bezier(0.22, 1, 0.36, 1); }
article.visible img { scale: 1; }
article::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to top, rgb(21 30 57 / 0.96) 8%, rgb(21 30 57 / 0.74) 40%, transparent 74%); }
.ficha { position: relative; z-index: 1; width: 100%; padding: 1.25rem 1rem; }
h3 { font-size: clamp(2.9rem, 8.4vw, 7rem); letter-spacing: -0.05em; line-height: 0.95; font-variant-numeric: tabular-nums; white-space: nowrap; }
.datos { margin-top: 0.9rem; }
.nombre { margin-bottom: 0.3rem; font-size: 1.25rem; font-weight: 600; }
.selector { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.35rem; margin-block: 0.5rem; }
.selector button { display: grid; align-content: center; min-height: 3.25rem; padding: 0.6rem 0.9rem; border-radius: 0.75rem; text-align: left; line-height: 1.25; color: #c6d3ea; cursor: pointer; transition: background-color 0.25s, color 0.25s; }
.selector button:hover { background: rgb(255 255 255 / 0.09); color: #fff; }
.selector [aria-selected="true"], .selector [aria-selected="true"]:hover { background: var(--color-sol); color: var(--color-noche); }
.selector strong { font-size: 1.4rem; font-weight: 600; letter-spacing: -0.03em; }
.ancho { display: none; }
.todos { margin-top: 2rem; }
@media (max-width: 47.99rem) {
  .selector button { padding-inline: 0.25rem; text-align: center; }
  .selector span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
}
@media (min-width: 48rem) {
  .ancho { display: block; } .angosto { display: none; }
  .obra { padding: 0.75rem; }
  .escena { height: clamp(22rem, 50svh, 34rem); }
  .ficha { display: flex; align-items: flex-end; justify-content: space-between; gap: 2rem; padding: clamp(1.5rem, 2.5vw, 2.25rem); }
  .datos { flex: 0 0 min(24rem, 42%); margin: 0; }
  .selector { margin-block: 0.75rem; }
}
@media (min-width: 64rem) {
  header { display: grid; grid-template-columns: 1fr 26rem; gap: 2rem; align-items: end; }
  header p { margin: 0; }
}
</style>
