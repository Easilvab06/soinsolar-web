<script setup lang="ts">
const props = defineProps<{ fotos: string[]; titulo: string }>()
const { t } = useI18n()
const publico = usePublico()
const abierta = ref(false)
const n = ref(0)
const abrir = (i: number) => { n.value = i; abierta.value = true }
const mover = (d: number) => { n.value = (n.value + d + props.fotos.length) % props.fotos.length }
const tecla = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') mover(1); if (e.key === 'ArrowLeft') mover(-1) }
// En la ventana, porque el foco puede estar en el botón de cerrar.
watch(abierta, (si) => (si ? addEventListener('keydown', tecla) : removeEventListener('keydown', tecla)))
onBeforeUnmount(() => removeEventListener('keydown', tecla))
</script>

<template>
  <div>
    <ul class="fotos">
      <li v-for="(f, i) in fotos" :key="f">
        <button type="button" :aria-label="t('galeria.abrir', { n: i + 1, total: fotos.length })" @click="abrir(i)">
          <NuxtImg format="webp" :src="f" alt="" width="400" height="300" densities="1" fit="cover" loading="lazy" />
        </button>
      </li>
    </ul>
    <UModal v-model:open="abierta" fullscreen :title="t('galeria.titulo', { n: n + 1, total: fotos.length })" :description="titulo">
      <template #body>
        <div class="visor">
          <img :key="fotos[n]" :src="publico(fotos[n]!)" :alt="`${titulo}. ${t('galeria.titulo', { n: n + 1, total: fotos.length })}`">
          <div v-if="fotos.length > 1" class="mandos">
            <button type="button" class="boton" @click="mover(-1)">{{ t('galeria.anterior') }}</button>
            <button type="button" class="boton" @click="mover(1)">{{ t('galeria.siguiente') }}</button>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.fotos { display: grid; gap: 0.5rem; grid-template-columns: repeat(auto-fill, minmax(min(45%, 15rem), 1fr)); }
button { display: block; width: 100%; cursor: pointer; }
.fotos img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; background: var(--color-bruma); }
.visor { display: grid; grid-template-rows: 1fr auto; gap: 1rem; height: 100%; min-height: 0; }
.visor img { width: 100%; height: 100%; min-height: 0; object-fit: contain; }
.mandos { display: flex; justify-content: center; gap: 0.75rem; }
.mandos button { width: auto; }
.fotos img { border-radius: 0.75rem; }
</style>
