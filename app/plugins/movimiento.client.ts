/**
 * Entradas con resorte al bajar. Todo el contenido es visible sin este archivo:
 * aquí solo se esconde lo que está bajo la pantalla justo antes de animarlo.
 * Con "reducir movimiento" activado no hace nada.
 */
const RESORTE = 'linear(0, 0.009, 0.035 2.1%, 0.141, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%, 0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1.004 83.8%, 1)'
const SUAVE = 'cubic-bezier(0.22, 1, 0.36, 1)'

// Qué entra y cómo. Lo que no está aquí no se mueve.
const SUBE = 'main h2, .ficha, .bento article, .tarjeta, .mosaico li, .noticias li, .logros a, .mapa li, .equipo li, .claves li, .fotos li, .dos > *, .cierre > *, .video, .clientes li, .lado li, .hoja, .proceso li h3, .proceso li p, .escala figcaption'
const BROTA = '.proceso .num, .play'

export default defineNuxtPlugin((nuxt) => {
  addEventListener('click', (e) => { if ((e.target as Element).closest?.('a[href^="#"]')) document.documentElement.classList.add('completa') }, { capture: true })
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
  let ojo: IntersectionObserver | undefined

  function preparar() {
    ojo?.disconnect()
    ojo = new IntersectionObserver((entradas) => {
      let turno = 0
      for (const e of entradas) {
        if (!e.isIntersecting) continue
        const el = e.target as HTMLElement
        ojo!.unobserve(el)
        const brota = el.dataset.mov === 'brota'
        delete el.dataset.mov
        el.animate(
          brota ? [{ opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1 }] : [{ opacity: 0, translate: '0 3rem', scale: 0.965 }, { opacity: 1, translate: '0 0', scale: 1 }],
          { duration: brota ? 900 : 850, delay: Math.min(turno++, 7) * 65, easing: brota ? RESORTE : SUAVE, fill: 'backwards' },
        )
      }
    }, { rootMargin: '0px 0px -7% 0px' })
    const alto = innerHeight
    // Medir algo dentro de una sección diferida obliga a calcularla entera: basta con saber que la sección está abajo.
    const lejos = new Set([...document.querySelectorAll('.diferida')].filter((s) => s.getBoundingClientRect().top >= alto))
    const marcar = (selector: string, tipo: string) => document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      if (el.dataset.mov) { ojo!.observe(el); return } // ya estaba en espera: se vuelve a vigilar
      if (!lejos.has(el.closest('.diferida')!) && el.getBoundingClientRect().top < alto) return // lo que ya se ve no se toca
      el.dataset.mov = tipo
      ojo!.observe(el)
    })
    marcar(SUBE, 'sube'); marcar(BROTA, 'brota')
  }
  nuxt.hook('app:suspense:resolve', () => { requestAnimationFrame(preparar) })
  nuxt.hook('page:finish', () => { setTimeout(preparar, 60) })
  // Al saltar con un enlace o con el teclado, nada puede quedar escondido.
  addEventListener('focusin', (e) => (e.target as HTMLElement).closest?.<HTMLElement>('[data-mov]')?.removeAttribute('data-mov'))
  addEventListener('beforeprint', () => document.querySelectorAll('[data-mov]').forEach((el) => el.removeAttribute('data-mov')))
})
