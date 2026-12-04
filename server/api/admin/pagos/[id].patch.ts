import prisma from '../../../utils/prisma'

// El ADMIN puede editar un abono: cambiar estado (0 pendiente, 1 aprobado,
// 2 rechazado — entre cualquiera) y/o corregir el monto. Los totales se
// recalculan solos porque el GET solo suma los aprobados (estado 1).
export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const rutLogueado = session?.user?.rut as string | undefined

  if (!rutLogueado) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado. Debes iniciar sesión.' })
  }

  const usuarioLogueado = await prisma.usuario.findUnique({
    where: { rutUsuario: rutLogueado },
    select: { tipoUsuario: true }
  })

  if (!usuarioLogueado || usuarioLogueado.tipoUsuario !== 'admin') {
    throw createError({ statusCode: 403, statusMessage: 'Se requiere rol de administrador para modificar pagos.' })
  }

  const idParam = getRouterParam(event, 'id')
  const codPago = parseInt(idParam || '0')

  if (!codPago || codPago <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'El id del abono no es válido.' })
  }

  const body = await readBody(event)

  // Debe venir al menos estado o monto
  if (body.estado === undefined && body.monto === undefined) {
    throw createError({ statusCode: 400, statusMessage: 'Se requiere el estado o el monto del abono.' })
  }

  // Validación del estado: 0 pendiente, 1 aprobado, 2 rechazado
  const datos: { estado?: number; monto?: number } = {}

  if (body.estado !== undefined) {
    const estado = Number(body.estado)
    if (![0, 1, 2].includes(estado)) {
      throw createError({ statusCode: 400, statusMessage: 'El estado debe ser 0 (pendiente), 1 (aprobado) o 2 (rechazado).' })
    }
    datos.estado = estado
  }

  // Validación del monto: entero > 0
  if (body.monto !== undefined) {
    const monto = Number(body.monto)
    if (!Number.isInteger(monto) || monto <= 0) {
      throw createError({ statusCode: 400, statusMessage: 'El monto debe ser un número entero mayor que 0.' })
    }
    datos.monto = monto
  }

  try {
    const pagoActualizado = await prisma.pago.update({
      where: { codPago },
      data: datos
    })

    return { success: true, pago: pagoActualizado }
  } catch (error: any) {
    // P2025: Prisma no encontró el abono
    if (error?.code === 'P2025') {
      throw createError({ statusCode: 404, statusMessage: 'Abono no encontrado.' })
    }
    throw createError({ statusCode: 500, statusMessage: 'Error al actualizar el abono' })
  }
})
