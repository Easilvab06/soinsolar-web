<script setup lang="ts">
import { NuxtLink } from '#components'
// Fotos de obras propias. Cada una enlaza a la ficha del proyecto donde aparece.
const { clave } = defineProps<{ clave: keyof typeof OBRAS }>()
const { t } = useI18n()
const idioma = useIdioma()
const P = '/media/proyectos/'
const OBRAS = {
  instalaciones: [
    ['transformador', `${P}diseno-e-implementacion-sistema-solar-autonomo-off-grid-neiva-huila/granja-soinsolar-07.png`],
    ['tablero', `${P}instalacion-sistema-de-bombeo-solar-finca-citroen-vereda-llano-del-pozo-ricaurte-cundinamarca/whatsapp-image-2020-06-07-at-83439-am-1.jpeg`],
    ['alpina', `${P}sistema-electrico-e-instalacion-de-luminarias-bodega-alpina-ibague/1.jpg`],
    ['tomaticos', `${P}tomaticos/dji-0938.jpg`],
    ['equipo', `${P}instalacion-sistema-de-bombeo-solar-finca-citroen-vereda-llano-del-pozo-ricaurte-cundinamarca/whatsapp-image-2020-06-07-at-83439-am.jpeg`],
  ],
  diseno: [
    ['techo', `${P}agroindustrial/imagen-de-whatsapp-2024-09-21-a-las-190706-d32df4a7.jpg`],
    ['suelo', `${P}piedras-tolima/dji-0719.jpg`],
    ['rieles', `${P}azimut/estructura-de-paneles.png`],
    ['bases', `${P}don-pollo/dji-20260724133510-0015-v.jpg`],
    ['cubierta', `${P}gerenciar/06.jpeg`],
  ],
  suministros: [
    ['inversor', `${P}don-pollo/dji-20260724133408-0005-v.jpg`],
    ['inversores', `${P}diseno-e-implementacion-sistema-solar-autonomo-off-grid-neiva-huila/granja-soinsolar-08.png`],
    ['paneles', `${P}oasis-pijao/proyect-oasis-pijao-7.png`],
    ['bombeo', `${P}instalacion-sistema-de-bombeo-solar-finca-citroen-vereda-llano-del-pozo-ricaurte-cundinamarca/whatsapp-image-2020-06-07-at-83437-am.jpeg`],
    ['luminaria', `${P}instalacion-luminarias-solares-alumbrado-publico-municipio-venadillo-tolima/whatsapp-image-2019-06-27-at-104210-am.jpeg`],
  ],
} as const
const fotos = OBRAS[clave]
const { data: fichas } = await useAsyncData(`obras-${clave}-${idioma.value}`, async () => {
  const l = await queryCollection(`proyectos_${idioma.value}`).select('url', 'imagen', 'galeria').all()
  return Object.fromEntries(fotos.map(([id, f]) => [id, l.find((p) => p.imagen === f || p.galeria?.includes(f))?.url]))
})
</script>

<template>
  <section class="marco pt-20 lg:pt-32" :aria-labelledby="`t-obras-${clave}`">
    <h2 :id="`t-obras-${clave}`" class="titulo-panel max-w-[20ch]">{{ t(`obras.${clave}.titulo`) }}</h2>
    <ul class="mt-9 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-6">
      <li v-for="([id, f], i) in fotos" :key="id" :class="i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'">
        <component :is="fichas?.[id] ? NuxtLink : 'div'" :to="fichas?.[id]" class="obra block">
          <span class="block overflow-hidden rounded-3xl"><NuxtImg format="webp" :src="f" :alt="t(`obras.${clave}.${id}`)" width="960" height="640" fit="cover" sizes="xs:420px sm:720px" loading="lazy" class="aspect-[3/2] w-full object-cover" /></span>
          <span class="mt-3 block text-lg leading-snug font-medium">{{ t(`obras.${clave}.${id}`) }}</span>
          <span v-if="fichas?.[id]" class="enlace mt-1 inline-block text-[0.9375rem]">{{ t('obras.ver') }}</span>
        </component>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.obra img { transition: scale 0.6s cubic-bezier(.2,.7,.2,1); } a.obra:hover img { scale: 1.04; }
</style>
