/** Pestañas que se recorren con flechas, Inicio y Fin. Los botones deben llevar ref="pestanas" dentro de un v-for. */
export function usePestanas(total: number, inicial = 0) {
  const n = ref(inicial)
  const pestanas = useTemplateRef<HTMLButtonElement[]>('pestanas')
  function teclas(e: KeyboardEvent) {
    const d = ({ ArrowRight: (n.value + 1) % total, ArrowDown: (n.value + 1) % total, ArrowLeft: (n.value + total - 1) % total, ArrowUp: (n.value + total - 1) % total, Home: 0, End: total - 1 } as Record<string, number>)[e.key]
    if (d === undefined) return
    e.preventDefault(); n.value = d; pestanas.value?.[d]?.focus()
  }
  return { n, teclas }
}
