<script setup lang="ts">
const props = defineProps<{ categoria?: string }>()
const { t } = useI18n()
const idioma = useIdioma()
const ruta = useRoute()
const router = useRouter()
const localePath = useLocalePath()
const PASO = 12

const { data } = await useAsyncData(`proyectos-${idioma.value}`, () => listarProyectos(idioma.value))
const todos = computed(() => data.value ?? [])
// Sin servidor, las fotos que aparecen al filtrar o ver más se crean al compilar. Mismas medidas y orden que TarjetaProyecto: de ellos sale el nombre del archivo.
if (import.meta.server && import.meta.prerender && useRuntimeConfig().public.estatico) {
  const img = useImage()
  const crear = (src: string, format: string, quality: number) => img.getSizes(src, { sizes: 'xs:360px sm:640px', modifiers: { width: 640, height: 440, format, quality, fit: 'cover' } })
  for (const { imagen } of todos.value) {
    if (!imagen) continue
    crear(imagen, 'webp', 66)
    crear(imagen, 'avif', 50)
    crear(imagen, 'webp', 50)
  }
}
const depto = ref(''); const tamano = ref(''); const visibles = ref(PASO)

// Los filtros viven en la dirección, para poder compartirlos. La página publicada es la misma para todos,
// así que se leen después de cargar.
onMounted(() => {
  const q = ruta.query
  if (typeof q.departamento === 'string' && departamentos.value.includes(q.departamento)) depto.value = q.departamento
  if (TAMANOS.some((x) => x.id === q.tamano)) tamano.value = String(q.tamano)
  watch([depto, tamano], () => {
    visibles.value = PASO
    router.replace({ query: { ...(depto.value && { departamento: depto.value }), ...(tamano.value && { tamano: tamano.value }) } })
  })
})
const deTipo = computed(() => todos.value.filter((p) => !props.categoria || p.categorias?.includes(props.categoria as never)))
const departamentos = computed(() => [...new Set(todos.value.map((p) => p.departamento).filter((d): d is string => !!d))].sort((a, b) => a.localeCompare(b, 'es')))
const filtrados = computed(() => deTipo.value.filter((p) => {
  if (depto.value && p.departamento !== depto.value) return false
  if (!tamano.value) return true
  const r = TAMANOS.find((x) => x.id === tamano.value)!; const k = kwpDe(p)
  return k !== undefined && k >= r.min && k < r.max
}))
const lista = computed(() => filtrados.value.slice(0, visibles.value))
// Al filtrar, cada tarjeta viaja a su nuevo lugar.
const mostrados = shallowRef(lista.value)
const moviendo = ref(false)
let listo = false
onMounted(() => { setTimeout(() => { listo = true }, 700) })
watch(lista, async (nuevos) => {
  const crece = nuevos.length > mostrados.value.length && mostrados.value.every((p, i) => p === nuevos[i])
  if (!listo || crece || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { mostrados.value = nuevos; return }
  moviendo.value = true
  await nextTick()
  const v = document.startViewTransition(async () => { mostrados.value = nuevos; await nextTick() })
  v.finished.finally(() => { moviendo.value = false })
}, { flush: 'sync' })
const nombre = (url: string) => (moviendo.value ? { 'view-transition-name': `t-${url.replace(/[^a-z0-9]/gi, '-')}` } : undefined)
const filtroActivo = computed(() => !!(depto.value || tamano.value))
const limpiar = () => { depto.value = ''; tamano.value = '' }

const rejilla = useTemplateRef('rejilla')
async function verMas() {
  const antes = visibles.value
  visibles.value += PASO
  await nextTick()
  rejilla.value?.querySelectorAll<HTMLElement>('a')[antes]?.focus({ preventScroll: true })
}
</script>

<template>
  <div class="marco listado">
    <div class="barra">
    <nav class="tipos" :aria-label="t('proyectos.tipo')">
      <NuxtLink :to="localePath('proyectos')" :aria-current="!categoria ? 'page' : undefined">{{ t('proyectos.cualquiera') }}</NuxtLink>
      <NuxtLink v-for="c in CATEGORIAS" :key="c.id" :to="c[idioma]" :aria-current="categoria === c.id ? 'page' : undefined">{{ t(`categorias.${c.id}`) }}</NuxtLink>
    </nav>
    <div class="filtros">
      <label>{{ t('proyectos.departamento') }}
        <select v-model="depto" class="campo"><option value="">{{ t('proyectos.cualquiera') }}</option><option v-for="d in departamentos" :key="d">{{ d }}</option></select>
      </label>
      <label>{{ t('proyectos.tamano') }}
        <select v-model="tamano" class="campo"><option value="">{{ t('proyectos.cualquiera') }}</option><option v-for="x in TAMANOS" :key="x.id" :value="x.id">{{ t(`tamanos.${x.id}`) }}</option></select>
      </label>
      <p role="status">{{ t('proyectos.resultados', filtrados.length) }}</p>
      <button v-if="filtroActivo" type="button" class="enlace" @click="limpiar">{{ t('proyectos.limpiar') }}</button>
    </div>
    </div>
    <p v-if="!filtrados.length" class="vacio">{{ t('proyectos.vacio') }}</p>
    <ul ref="rejilla" :class="{ destacada: mostrados.length > 4 }"><li v-for="(p, i) in mostrados" :key="p.url" :style="nombre(p.url)"><TarjetaProyecto :p="p" :primera="i === 0" /></li></ul>
    <button v-if="filtrados.length > visibles" type="button" class="boton mas" @click="verMas">{{ t('proyectos.mas') }}</button>
  </div>
</template>

<style scoped>
.listado { padding-bottom: clamp(4.5rem, 9vw, 8rem); }
.barra { position: relative; z-index: 2; margin-top: -2rem; padding: clamp(1.25rem, 2.5vw, 2rem); border-radius: 1.5rem; background: #fff; box-shadow: 0 1.5rem 3.5rem -1.5rem rgb(31 43 78 / 0.4); }
.tipos { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.tipos a { padding: 0.6rem 1.15rem; border-radius: 99px; background: var(--color-bruma); font-weight: 500; }
.tipos a:hover { background: var(--color-cielo-200); }
.tipos a[aria-current] { background: var(--color-sol); font-weight: 600; }
.filtros { display: flex; flex-wrap: wrap; align-items: end; gap: 1rem 1.5rem; margin-top: 1.25rem; }
.filtros label { display: grid; gap: 0.3rem; font-weight: 500; flex: 1 1 12rem; max-width: 18rem; }
.filtros p { padding-block: 0.4rem; margin-left: auto; font-size: 1.5rem; font-weight: 600; letter-spacing: -0.025em; }
.filtros button { cursor: pointer; padding-block: 0.7rem; }
.vacio { margin-top: 3rem; font-size: 1.25rem; }
ul { display: grid; gap: 3rem 1.5rem; margin-top: 3rem; }
.mas { margin: 4rem auto 0; display: flex; cursor: pointer; }
@media (max-width: 39.99rem) { .tipos { flex-wrap: nowrap; overflow-x: auto; margin-inline: -1.25rem; padding: 0.35rem 1.25rem 0.75rem; scrollbar-width: thin; } .tipos a { flex: none; } }
@media (min-width: 40rem) { ul { grid-template-columns: 1fr 1fr; } }
@media (min-width: 64rem) {
  ul { grid-template-columns: repeat(3, 1fr); }
  .destacada li:first-child { grid-column: span 2; grid-row: span 2; }
  .destacada li:first-child :deep(.marco-foto) { flex: 1; aspect-ratio: auto; }
  .destacada li:first-child :deep(.titulo-p) { font-size: clamp(1.75rem, 2.8vw, 2.5rem); letter-spacing: -0.035em; }
}
</style>
