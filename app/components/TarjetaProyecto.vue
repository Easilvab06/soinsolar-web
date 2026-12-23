<script setup lang="ts">
const props = defineProps<{ p: FichaProyecto; primera?: boolean; suelta?: boolean }>()
// La foto de la tarjeta se convierte en el encabezado de la ficha al abrirla.
const activa = useState('ficha-activa', () => '')
const transicion = computed(() => (!props.suelta && activa.value === props.p.url ? { 'view-transition-name': 'foto-ficha' } : undefined))
const { t } = useI18n()
const idioma = useIdioma()
const lugar = computed(() => [props.p.ciudad, props.p.departamento].filter(Boolean).join(', '))
const datos = computed(() => [props.p.paneles && t('proyectos.paneles', { n: cifra(props.p.paneles, idioma.value) }), props.p.kwp && `${cifra(props.p.kwp, idioma.value)} kWp`].filter(Boolean).join(', '))
</script>

<template>
  <NuxtLink :to="p.url" class="tarjeta" @click="activa = p.url">
    <span class="marco-foto" :style="transicion">
    <NuxtPicture v-if="p.imagen && primera" format="avif" legacy-format="webp" :src="p.imagen" alt="" width="640" height="440" fit="cover" sizes="xs:360px sm:640px" quality="50" :preload="{ fetchPriority: 'high' }" loading="eager" :img-attrs="{ fetchpriority: 'high' }" />
    <NuxtImg v-else-if="p.imagen" format="webp" :src="p.imagen" alt="" width="640" height="440" fit="cover" sizes="xs:360px sm:640px" loading="lazy" />
    <span v-else class="hueco" />
    </span>
    <span class="titulo-p">{{ p.titulo }}</span>
    <span v-if="lugar">{{ lugar }}</span>
    <span v-if="datos" class="datos">{{ datos }}</span>
  </NuxtLink>
</template>

<style scoped>
.tarjeta { display: flex; flex-direction: column; height: 100%; gap: 0.15rem; }
picture { display: contents; }
.marco-foto { display: block; overflow: hidden; border-radius: 1.25rem; background: var(--color-bruma); aspect-ratio: 4 / 3; margin-bottom: 0.9rem; }
.marco-foto :deep(img), .hueco { display: block; width: 100%; height: 100%; object-fit: cover; transition: scale 0.6s cubic-bezier(.2,.7,.2,1); }
.tarjeta:hover :deep(img) { scale: 1.05; }
.titulo-p { font-size: 1.25rem; font-weight: 600; line-height: 1.22; letter-spacing: -0.02em; text-wrap: balance; }
.tarjeta:hover .titulo-p { text-decoration: underline; text-decoration-color: var(--color-sol); text-decoration-thickness: 3px; text-underline-offset: 0.2em; }
.datos { font-weight: 550; font-variant-numeric: tabular-nums; }
</style>
