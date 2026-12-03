import prisma from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  // 1. VALIDACIÓN DE SEGURIDAD (Solo Admin)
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

  // 2. LÓGICA DE ACTUALIZACIÓN
  const idParam = getRouterParam(event, 'id')
  const codPedido = parseInt(idParam?.replace('PED-', '') || idParam || '0')
  const body = await readBody(event)

  try {
    const pedidoActualizado = await prisma.pedido.update({
      where: { codPedido },
      data: {
        ...(body.estado !== undefined && { estado: body.estado }),
        
        ...(body.fechaEstimadaEntrega !== undefined && { 
          fechaEstimadaEntrega: body.fechaEstimadaEntrega ? new Date(body.fechaEstimadaEntrega) : null 
        })
      }
    })

    return pedidoActualizado
  } catch (error) {
    console.error('Error al actualizar pedido:', error)
    throw createError({ statusCode: 500, statusMessage: 'Error al actualizar el pedido' })
  }
})