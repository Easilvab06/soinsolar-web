/**
 * Paneles interactivos de cada servicio, por su slug en español. El orden es el de la página.
 * Se cargan aparte: cada página descarga solo los suyos.
 */
import type { Component } from 'vue'
type Panel = [componente: Component, props?: Record<string, string>]
const Intro = defineAsyncComponent(() => import('~/components/servicios/IntroServicio.vue'))
const Obras = defineAsyncComponent(() => import('~/components/servicios/ObrasServicio.vue'))
const Techo = defineAsyncComponent(() => import('~/components/servicios/TechoSolar.vue'))
const Dia = defineAsyncComponent(() => import('~/components/servicios/DiaSolar.vue'))
const Pago = defineAsyncComponent(() => import('~/components/servicios/FormasPago.vue'))
const Tablero = defineAsyncComponent(() => import('~/components/servicios/TableroCasa.vue'))
const Consumo = defineAsyncComponent(() => import('~/components/servicios/ConsumoHogar.vue'))
const Vaso = defineAsyncComponent(() => import('~/components/servicios/VasoPotencia.vue'))
const Visita = defineAsyncComponent(() => import('~/components/servicios/InformeVisita.vue'))
const Termica = defineAsyncComponent(() => import('~/components/servicios/CamaraTermica.vue'))
const Capas = defineAsyncComponent(() => import('~/components/servicios/PanelPorCapas.vue'))
const Respaldo = defineAsyncComponent(() => import('~/components/servicios/BateriaRespaldo.vue'))
const Noche = defineAsyncComponent(() => import('~/components/servicios/DiaNoche.vue'))
const Arbol = defineAsyncComponent(() => import('~/components/servicios/ArbolSolar.vue'))

export const PANELES_SERVICIO: Record<string, Panel[]> = {
  'energias-renovables': [[Intro, { clave: 'energias' }], [Techo], [Dia], [Pago]],
  'instalaciones-electricas': [[Intro, { clave: 'instalaciones' }], [Tablero], [Obras, { clave: 'instalaciones' }]],
  'eficiencia-energetica': [[Intro, { clave: 'eficiencia' }], [Consumo], [Vaso]],
  'visitas-tecnicas': [[Intro, { clave: 'visitas' }], [Visita]],
  'diseno-interventoria-e-ingenieria': [[Intro, { clave: 'diseno' }], [Termica], [Obras, { clave: 'diseno' }]],
  'suministros-de-equipos': [[Intro, { clave: 'suministros' }], [Capas], [Respaldo], [Obras, { clave: 'suministros' }]],
  'invenciones-renovables': [[Intro, { clave: 'invenciones' }], [Noche], [Arbol]],
  // Mantenimiento presenta primero el robot de limpieza y después la cámara térmica.
  mantenimiento: [[Termica]],
  // Páginas internas: primero su texto y después el panel que lo explica.
  solar: [[Techo]], 'disenos-energias-renovables': [[Techo]], inversores: [[Dia]],
  internas: [[Tablero]], 'instalaciones-electrica-mantenimiento': [[Tablero]],
  'auditoria-energetica': [[Consumo]], 'diseno-e-instalacion-de-condensadores': [[Vaso]], 'estudio-de-calidad-energetica': [[Vaso]],
  'sistemas-solares': [[Termica]], 'paneles-solares': [[Capas]], baterias: [[Respaldo]], controladores: [[Respaldo]],
  iluminacion: [[Noche]], 'arboles-solares': [[Arbol]], 'estaciones-de-carga-para-dispositivos-moviles': [[Arbol]],
}
