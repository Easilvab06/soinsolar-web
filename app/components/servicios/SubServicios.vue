<script setup lang="ts">
defineProps<{ titulo: string; servicios: { url: string; titulo: string; imagen?: string; seo_descripcion?: string }[] }>()
const abierto = ref(0)
</script>

<template>
  <section aria-labelledby="t-incluye">
    <h2 id="t-incluye">{{ titulo }}</h2>
    <ul>
      <li v-for="(s, i) in servicios" :key="s.url" :class="{ abierto: abierto === i }" @mouseenter="abierto = i" @focusin="abierto = i">
        <NuxtLink :to="s.url">
          <NuxtImg v-if="s.imagen" format="webp" :src="s.imagen" alt="" width="960" height="720" fit="cover" sizes="xs:420px sm:800px" loading="lazy" />
          <span class="texto"><strong>{{ s.titulo }}</strong><span v-if="s.seo_descripcion" class="detalle"><span>{{ s.seo_descripcion }}</span></span></span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
h2 { margin-bottom: 1.75rem; font-size: clamp(1.9rem, 3vw, 2.75rem); letter-spacing: -0.035em; }
ul { display: grid; gap: 0.75rem; }
a { position: relative; isolation: isolate; display: flex; align-items: flex-end; height: 100%; min-height: 15rem; border-radius: 1.5rem; overflow: hidden; color: #fff; background: var(--color-noche); }
img { position: absolute; z-index: -2; inset: 0; width: 100%; height: 100%; object-fit: cover; }
a::before { content: ''; position: absolute; z-index: -1; inset: 0; background: linear-gradient(to top, rgb(21 30 57 / 0.96) 6%, rgb(21 30 57 / 0.72) 45%, rgb(21 30 57 / 0.05) 90%); }
.texto { display: block; width: 100%; min-width: 0; padding: 1.5rem; }
strong { display: block; font-size: 1.4rem; font-weight: 600; line-height: 1.15; letter-spacing: -0.025em; }
.detalle { display: block; margin-top: 0.5rem; line-height: 1.45; }
@media (min-width: 40rem) and (max-width: 63.99rem) { ul { grid-template-columns: 1fr 1fr; } }
/* En pantallas grandes, la foto señalada se abre y cuenta de qué se trata. */
@media (min-width: 64rem) {
  ul { display: flex; height: 27rem; }
  li { flex: 1 1 0; min-width: 0; transition: flex-grow 0.5s cubic-bezier(0.2, 0.8, 0.2, 1); }
  .abierto { flex-grow: 2.7; }
  .detalle { display: grid; grid-template: 0fr / minmax(0, 1fr); margin: 0; opacity: 0; transition: grid-template-rows 0.4s, opacity 0.2s; }
  .detalle > span { overflow: hidden; width: 27rem; max-width: none; }
  .abierto .detalle { grid-template-rows: 1fr; opacity: 1; margin-top: 0.6rem; transition-delay: 0.15s; }
  strong { font-size: clamp(1.05rem, 1.35vw, 1.35rem); hyphens: auto; }
}
</style>
