import prisma from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: solo admin puede modificar pedidos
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
    throw createError({ statusCode: 403, statusMessage: 'Se requiere rol de administrador para modificar pedidos.' })
  }

  // 2. El id del pedido viene en la URL y puede llegar como "PED-5" o "5"
  const idParam = getRouterParam(event, 'id')
  const codPedido = parseInt(idParam?.replace('PED-', '') || '0')

  if (!codPedido || codPedido <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'El id del pedido no es válido.' })
  }

  const body = await readBody(event)

  // 3. Validación: solo se actualizan los campos que vienen y son válidos
  const estadosValidos = [0, 1, 2, 3]
  const datos: { estado?: number; fechaEstimadaEntrega?: Date | null } = {}

  if (body.estado !== undefined) {
    if (!estadosValidos.includes(Number(body.estado))) {
      throw createError({ statusCode: 400, statusMessage: 'El estado debe ser 0 (pendiente), 1 (en proceso), 2 (entregado) o 3 (cancelado).' })
    }
    datos.estado = Number(body.estado)
  }

  if (body.fechaEstimadaEntrega !== undefined) {
    if (body.fechaEstimadaEntrega === null || body.fechaEstimadaEntrega === '') {
      // Fecha vacía: se limpia en la BD
      datos.fechaEstimadaEntrega = null
    } else {
      const fecha = new Date(body.fechaEstimadaEntrega)
      if (isNaN(fecha.getTime())) {
        throw createError({ statusCode: 400, statusMessage: 'La fecha estimada de entrega no es válida.' })
      }
      datos.fechaEstimadaEntrega = fecha
    }
  }

  // 4. Actualización solo con los campos validados
  try {
    const pedidoActualizado = await prisma.pedido.update({
      where: { codPedido },
      data: datos
    })

    return {
      ok: true,
      mensaje: 'Pedido actualizado correctamente.',
      estado: pedidoActualizado.estado,
      fechaEstimadaEntrega: pedidoActualizado.fechaEstimadaEntrega
    }
  } catch (error: any) {
    // P2025: Prisma no encontró el pedido
    if (error?.code === 'P2025') {
      throw createError({ statusCode: 404, statusMessage: 'Pedido no encontrado' })
    }
    console.error('Error al actualizar pedido:', error)
    throw createError({ statusCode: 500, statusMessage: 'Error al actualizar el pedido' })
  }
})
