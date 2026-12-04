import prisma from '../../utils/prisma'

// El CLIENTE solo puede CANCELAR su propio pedido (y solo si está pendiente).
// No puede cambiarlo a ningún otro estado.
export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: sesión obligatoria
  const session = await getUserSession(event)
  const rutLogueado = session?.user?.rut as string | undefined

  if (!rutLogueado) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado. Debes iniciar sesión.' })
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

  // 3. El pedido debe ser del usuario logueado
  if (pedidoDb.rutUsuario !== rutLogueado) {
    throw createError({ statusCode: 403, statusMessage: 'No tienes permiso para modificar este pedido.' })
  }

  // 4. El body SOLO acepta la acción de cancelar
  const body = await readBody(event)

  if (body?.accion !== 'cancelar') {
    throw createError({
      statusCode: 400,
      statusMessage: 'Acción no permitida. El cliente solo puede cancelar su pedido.'
    })
  }

  // 5. REGLA: solo se cancela si está pendiente (estado 0). En proceso (1) o más → 409.
  //    Los abonos aprobados quedan como historial (no se tocan).
  if (pedidoDb.estado !== 0) {
    throw createError({
      statusCode: 409,
      statusMessage: 'No puedes cancelar: el pedido ya está en proceso.'
    })
  }

  await prisma.pedido.update({
    where: { codPedido },
    data: { estado: 3 } // 3 = Cancelado
  })

  return { ok: true, mensaje: 'Pedido cancelado.' }
})
