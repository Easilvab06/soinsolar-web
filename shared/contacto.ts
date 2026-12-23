import { z } from 'zod'

export const SERVICIOS_FORM = ['energias-renovables', 'movilidad-electrica', 'instalaciones-electricas', 'mantenimiento', 'eficiencia-energetica', 'visitas-tecnicas', 'diseno', 'suministros', 'otro'] as const

// Los mensajes son claves de traducción. El mismo esquema valida en el navegador y en el servidor.
export const esquemaContacto = z.object({
  nombre: z.string().trim().min(2, 'errores.nombre').max(100, 'errores.largo').transform((v) => v.replace(/\s+/g, ' ')),
  telefono: z.string().trim().regex(/^\+?[\d\s()-]{7,20}$/, 'errores.telefono').refine((v) => v.replace(/\D/g, '').length >= 7, 'errores.telefono'),
  email: z.string().trim().max(160, 'errores.largo').email('errores.email'),
  servicio: z.enum(SERVICIOS_FORM, { error: 'errores.servicio' }),
  acepta: z.literal(true, { error: 'errores.acepta' }),
})
export type Contacto = z.infer<typeof esquemaContacto>
