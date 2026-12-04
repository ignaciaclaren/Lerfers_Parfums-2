import prisma from '../../../utils/prisma'

// El ADMIN puede eliminar un pedido SOLO si no tiene pagos registrados.
// Con pagos → 409 (los pagos son historial; en ese caso se cancela el pedido).
export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: solo admin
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
    throw createError({ statusCode: 403, statusMessage: 'Se requiere rol de administrador.' })
  }

  // 2. El id del pedido viene en la URL ("PED-5" o "5")
  const idParam = getRouterParam(event, 'id')
  const codPedido = parseInt(idParam?.replace('PED-', '') || '0')

  if (!codPedido || codPedido <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'El id del pedido no es válido.' })
  }

  const pedidoDb = await prisma.pedido.findUnique({
    where: { codPedido }
  })

  if (!pedidoDb) {
    throw createError({ statusCode: 404, statusMessage: 'Pedido no encontrado.' })
  }

  // 3. LA REGLA: si tiene pagos asociados, NO se borra (historial de ventas)
  const cantidadPagos = await prisma.pago.count({
    where: { codPedido }
  })

  if (cantidadPagos > 0) {
    throw createError({
      statusCode: 409,
      statusMessage: 'No se puede eliminar: el pedido tiene pagos registrados. Puedes cancelarlo.'
    })
  }

  // 4. Sin pagos: borramos sus líneas de producto_pedido y el pedido en una transacción
  await prisma.$transaction(async (tx) => {
    await tx.productoPedido.deleteMany({
      where: { codPedido }
    })

    await tx.pedido.delete({
      where: { codPedido }
    })
  })

  return { ok: true, mensaje: 'Pedido eliminado.' }
})
