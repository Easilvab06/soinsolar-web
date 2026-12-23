<script setup lang="ts">
// Barra inferior del celular, como en una aplicación. Aparece al empezar a bajar y se aparta al llegar al cotizador.
const { t } = useI18n()
const localePath = useLocalePath()
const visible = ref(false)
let enCotizador = false
const revisar = () => { visible.value = scrollY > 260 && !enCotizador }
let ojo: IntersectionObserver | undefined
onMounted(() => {
  addEventListener('scroll', revisar, { passive: true })
  const c = document.querySelector('#cotizar')
  if (c) { ojo = new IntersectionObserver(([e]) => { enCotizador = !!e?.isIntersecting; revisar() }); ojo.observe(c) }
})
onBeforeUnmount(() => { removeEventListener('scroll', revisar); ojo?.disconnect() })
const ICONOS = {
  inicio: 'M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10',
  proyectos: 'M4 6h16l1.5 11h-19zM3.2 11.5h17.6M12 6v11M8 20h8',
  servicios: 'M13 3 5 13.5h6L10 21l8.5-11H12.5z',
  contacto: 'M4 5.5h16v11H11l-4.5 3.5v-3.5H4z',
}
const lados = [['inicio', 'proyectos'], ['servicios', 'contacto']] as const
</script>

<template>
  <nav class="barra-app" :class="{ visible }" :aria-label="t('nav.barra')" :inert="!visible">
    <template v-for="(lado, i) in lados" :key="i">
      <a v-if="i" class="sol-app" href="#cotizar"><span aria-hidden="true" />{{ t('nav.cotizar') }}</a>
      <NuxtLink v-for="n in lado" :key="n" :to="n === 'inicio' ? localePath('/') : localePath(n)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONOS[n]" /></svg>{{ t(`nav.${n}`) }}
      </NuxtLink>
    </template>
  </nav>
</template>

<style scoped>
.barra-app { display: none; }
@media (max-width: 67.99rem) {
  .barra-app {
    position: fixed; z-index: 25; inset: auto 0.75rem max(0.75rem, env(safe-area-inset-bottom)); display: grid; grid-template-columns: repeat(5, 1fr); align-items: end;
    max-width: 30rem; margin-inline: auto; padding: 0.55rem 0.4rem 0.5rem; border-radius: 1.75rem; background: rgb(255 255 255 / 0.97);
    box-shadow: 0 0 0 1px rgb(31 43 78 / 0.08), 0 1rem 2.5rem -0.5rem rgb(21 30 57 / 0.45);
    visibility: hidden; translate: 0 140%; transition: translate 0.55s cubic-bezier(0.3, 1.35, 0.5, 1), visibility 0s 0.55s;
  }
  .visible { visibility: visible; translate: 0 0; transition: translate 0.55s cubic-bezier(0.3, 1.35, 0.5, 1); }
}
a { display: grid; justify-items: center; gap: 0.15rem; min-height: 3rem; font-size: 0.75rem; font-weight: 500; transition: scale 0.25s cubic-bezier(0.3, 1.6, 0.5, 1); }
a:active { scale: 0.88; }
svg { width: 1.6rem; height: 1.6rem; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
a[aria-current="page"] { font-weight: 700; } a[aria-current="page"] svg { fill: var(--color-sol); }
.sol-app { font-weight: 650; }
.sol-app span { width: 3.4rem; height: 3.4rem; margin-top: -1.75rem; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff3c0, var(--color-sol-claro) 45%, var(--color-sol)); box-shadow: 0 0 0 0.3rem #fff, 0 0.6rem 1.4rem rgb(235 189 24 / 0.6); }
</style>
