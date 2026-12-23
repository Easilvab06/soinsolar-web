<script setup lang="ts">
const { doc } = defineProps<{ doc: any }>()
const { t } = useI18n()
const idioma = useIdioma()
const localePath = useLocalePath()
const f = (n: number) => cifra(n, idioma.value)
const categoria = computed(() => CATEGORIAS.find((c) => doc.categorias?.includes(c.id)))
const lugar = computed(() => [doc.ciudad, doc.departamento].filter(Boolean).join(', '))
// Solo se listan los datos que la ficha trae: los vacíos no se muestran.
const datos = computed(() => ([
  ['kwp', doc.kwp && `${f(doc.kwp)} kWp`], ['paneles', doc.paneles && f(doc.paneles)], ['panel_w', doc.panel_w && `${f(doc.panel_w)} W`],
  ['baterias_kwh', doc.baterias_kwh && `${f(doc.baterias_kwh)} kWh`], ['ahorro_mensual_cop', doc.ahorro_mensual_cop && `$${doc.ahorro_mensual_cop.toLocaleString('es-CO')}`],
  ['co2_toneladas', doc.co2_toneladas && t('proyectos.toneladas', { n: f(doc.co2_toneladas) })],
  ['lugar', doc.lugar ?? lugar.value], ['cliente', doc.cliente], ['aliado', doc.aliado],
  ['tipo', doc.categorias?.map((c: string) => t(`categorias.${c}`)).join(', ')],
] as [string, string | undefined][]).filter(([, v]) => v))
const claves = computed(() => ['kwp', 'paneles', 'baterias_kwh', 'ahorro_mensual_cop'].flatMap((k) => { const d = datos.value.find(([n]) => n === k); return d ? [{ k, v: d[1] }] : [] }))
const resto = computed(() => datos.value.filter(([k]) => !claves.value.some((c) => c.k === k)))
const fotos = computed<string[]>(() => doc.galeria?.length ? doc.galeria : doc.imagen ? [doc.imagen] : [])
const principal = computed(() => doc.imagen ?? fotos.value[0])

const { data } = await useAsyncData(`relacionados-${doc.url}`, async () => {
  const k = kwpDe(doc) ?? 0
  return (await listarProyectos(idioma.value)).filter((p) => p.url !== doc.url && p.categorias?.some((c) => doc.categorias?.includes(c)))
    .sort((a, b) => Math.abs((kwpDe(a) ?? 0) - k) - Math.abs((kwpDe(b) ?? 0) - k)).slice(0, 3)
})
</script>

<template>
  <article>
    <CabeceraPagina :titulo="doc.titulo" :foto="principal" :hora="10.5" ficha :migas="[{ texto: t('nav.proyectos'), a: localePath('proyectos') }, ...(categoria ? [{ texto: t(`categorias.${categoria.id}`), a: categoria[idioma] }] : [])]" />
    <div class="marco cuerpo">
      <ul v-if="claves.length" class="claves"><li v-for="c in claves" :key="c.k"><strong>{{ c.v }}</strong><span>{{ t(`proyectos.datos.${c.k}`) }}</span></li></ul>
      <div class="dos">
        <dl v-if="resto.length"><div v-for="[k, v] in resto" :key="k"><dt>{{ t(`proyectos.datos.${k}`) }}</dt><dd>{{ v }}</dd></div></dl>
        <ContentRenderer :value="doc" class="prosa" />
      </div>
      <figure v-if="doc.paneles && doc.paneles <= 920" class="escala">
        <CampoPaneles class="ancho" :paneles="doc.paneles" :filas="10" :columnas="92" :etiqueta="t('proyectos.etiqueta', { n: f(doc.paneles) })" />
        <CampoPaneles class="angosto" :paneles="doc.paneles" :filas="20" :columnas="46" :etiqueta="t('proyectos.etiqueta', { n: f(doc.paneles) })" />
        <figcaption>{{ t('proyectos.bajada') }}</figcaption>
      </figure>
      <section v-if="fotos.length > 1"><h2>{{ t('proyectos.galeria') }}</h2><GaleriaFotos :fotos="fotos" :titulo="doc.titulo" /></section>
      <section v-if="data?.length"><h2>{{ t('proyectos.relacionados') }}</h2><ul class="rel"><li v-for="p in data" :key="p.url"><TarjetaProyecto :p="p" suelta /></li></ul></section>
    </div>
  </article>
</template>

<style scoped>
.cuerpo { padding-bottom: clamp(4.5rem, 9vw, 8rem); display: grid; gap: clamp(3rem, 6vw, 5.5rem); }
.cuerpo > * { min-width: 0; }
.cuerpo > :first-child:not(.claves) { margin-top: 3.5rem; }
.claves { position: relative; z-index: 2; display: flex; flex-wrap: wrap; margin-top: -2.5rem; border-radius: 1.5rem; overflow: hidden; background: var(--color-sol); box-shadow: 0 1.5rem 3.5rem -1.5rem rgb(31 43 78 / 0.5); }
.claves li { flex: 1 1 13rem; display: grid; gap: 0.35rem; padding: clamp(1.25rem, 2.6vw, 2.25rem); box-shadow: -1px -1px 0 rgb(31 43 78 / 0.22); }
.claves strong { font-size: clamp(1.9rem, 3.3vw, 3.1rem); font-weight: 600; line-height: 1; letter-spacing: -0.045em; white-space: nowrap; }
.claves span { font-weight: 500; }
.dos { display: grid; gap: 2.5rem; }
.dos .prosa { font-size: 1.125rem; }
dl { align-self: start; padding: 0.75rem 1.5rem; border-radius: 1.25rem; background: var(--color-bruma); }
dl > div { display: grid; grid-template-columns: 8.5rem 1fr; gap: 1rem; padding: 0.8rem 0; }
dl > div + div { border-top: 1px solid rgb(31 43 78 / 0.15); }
dd { font-weight: 600; overflow-wrap: anywhere; }
.escala { container-type: inline-size; } .escala figcaption { margin-top: 1rem; } .ancho { display: none; }
h2 { margin-bottom: 1.75rem; font-size: clamp(1.9rem, 3vw, 2.75rem); letter-spacing: -0.035em; }
.rel { display: grid; gap: 2rem 1.5rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); }
@media (min-width: 64rem) { .dos { grid-template-columns: 1fr 26rem; gap: 7%; } .dos dl { order: 2; } .ancho { display: block; } .angosto { display: none; } }
</style>
