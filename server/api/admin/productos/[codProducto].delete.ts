import prisma from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: mismo portero que el DELETE de clientes
  const session = await getUserSession(event)
  const rutLogueado = session.user?.rut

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

  // 2. El producto que se quiere borrar
  const codProducto = getRouterParam(event, 'codProducto')
  if (!codProducto) {
    throw createError({ statusCode: 400, statusMessage: 'Falta el código del producto.' })
  }

  const producto = await prisma.producto.findUnique({
    where: { codProducto }
  })

  if (!producto) {
    throw createError({ statusCode: 404, statusMessage: 'Producto no encontrado.' })
  }

  // 3. LA REGLA: si tiene pedidos asociados, NO (la FK producto_pedido
  // tiene onDelete: Restrict, no queremos romper el historial de ventas)
  const cantidadPedidos = await prisma.productoPedido.count({
    where: { codProducto }
  })

  if (cantidadPedidos > 0) {
    throw createError({
      statusCode: 409,
      statusMessage: 'No se puede eliminar: el producto tiene pedidos asociados. Puedes desactivarlo.'
    })
  }

  // 4. Sin pedidos: borramos sus categorías y el producto en una transacción
  await prisma.$transaction(async (tx) => {
    await tx.productoCategoria.deleteMany({
      where: { codProducto }
    })

    await tx.producto.delete({
      where: { codProducto }
    })
  })

  return { ok: true, mensaje: 'Producto eliminado.' }
})
