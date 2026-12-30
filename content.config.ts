import { defineCollection, defineContentConfig } from '@nuxt/content'
import { z } from 'zod'

const base = {
  titulo: z.string(),
  slug: z.string(),
  url: z.string(),
  traduccion: z.string().optional(),
  imagen: z.string().optional(),
  galeria: z.array(z.string()).optional(),
  seo_titulo: z.string().optional(),
  seo_descripcion: z.string().optional(),
}
const positivo = z.number().positive().optional() // un 0 es relleno, nunca un dato

const proyectos = z.object({
  ...base,
  orden: z.number().optional(),
  categorias: z.array(z.enum(['autonomos', 'inyeccion-a-la-red', 'hibridos', 'bombeo', 'iluminacion', 'electricos', 'estaciones-de-carga'])).optional(),
  ciudad: z.string().optional(),
  departamento: z.string().optional(),
  lugar: z.string().optional(),
  cliente: z.string().optional(),
  aliado: z.string().optional(),
  kwp: positivo,
  paneles: positivo,
  panel_w: positivo,
  baterias_kwh: positivo,
  ahorro_mensual_cop: positivo,
  co2_toneladas: positivo,
})
const noticias = z.object({ ...base, orden: z.number().optional(), fecha: z.string().optional(), tema: z.string().optional() })
const servicios = z.object({ ...base, resumen: z.string().optional(), icono: z.string().optional(), padre: z.string().optional(), credito: z.object({ autor: z.string(), licencia: z.string(), url: z.string() }).optional(), orden: z.number().optional(), guia: z.object({ frase: z.string().optional(), sirve: z.array(z.string()), pasos: z.array(z.string()).optional(), palabras: z.array(z.object({ palabra: z.string(), significa: z.string() })).optional() }).optional() })
const paginas = z.object(base)

const pagina = (idioma: string, carpeta: string, schema: any) =>
  defineCollection({ type: 'page', source: { include: `${idioma}/${carpeta}/*.md`, prefix: `/${idioma}/${carpeta}` }, schema })

export default defineContentConfig({
  collections: {
    proyectos_es: pagina('es', 'proyectos', proyectos),
    proyectos_en: pagina('en', 'proyectos', proyectos),
    noticias_es: pagina('es', 'noticias', noticias),
    noticias_en: pagina('en', 'noticias', noticias),
    servicios_es: pagina('es', 'servicios', servicios),
    servicios_en: pagina('en', 'servicios', servicios),
    paginas_es: pagina('es', 'paginas', paginas),
    paginas_en: pagina('en', 'paginas', paginas),
    equipo: defineCollection({ type: 'data', source: '*/equipo.yml', schema: z.object({ equipo: z.array(z.object({ nombre: z.string(), cargo: z.string().optional(), foto: z.string().optional() })) }) }),
    nosotros: defineCollection({ type: 'data', source: '*/nosotros.yml', schema: z.object({ resumen: z.string(), mision: z.string(), vision: z.string(), valores: z.array(z.object({ nombre: z.string(), texto: z.string() })) }) }),
    clientes: defineCollection({ type: 'data', source: 'clientes.yml', schema: z.object({ clientes: z.array(z.object({ nombre: z.string(), logo: z.string() })) }) }),
  },
})
