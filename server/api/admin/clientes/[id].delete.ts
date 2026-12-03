import prisma from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: mismo portero que la lista y la ficha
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

  // 2. El cliente que se quiere borrar
  const rutCliente = getRouterParam(event, 'id')
  if (!rutCliente) {
    throw createError({ statusCode: 400, statusMessage: 'Falta el RUT del cliente.' })
  }

  const cliente = await prisma.usuario.findUnique({
    where: { rutUsuario: rutCliente }
  })

  // Si no existe (o es un admin que se coló), 404
  if (!cliente || cliente.tipoUsuario !== 'cliente') {
    throw createError({ statusCode: 404, statusMessage: 'Cliente no encontrado.' })
  }

  // 3. LA REGLA: si tiene pedidos (con ellos viene la deuda), NO se borra
  const cantidadPedidos = await prisma.pedido.count({
    where: { rutUsuario: rutCliente }
  })

  if (cantidadPedidos > 0) {
    throw createError({
      statusCode: 409,
      statusMessage: 'No se puede eliminar: el cliente tiene pedidos asociados (y posible deuda).'
    })
  }

  // 4. Sin pedidos ni deuda: adiós 👋
  await prisma.usuario.delete({
    where: { rutUsuario: rutCliente }
  })

  return { ok: true, mensaje: 'Cliente eliminado.' }
})