import prisma from '../../utils/prisma'

// El cliente informa su propio abono: requiere sesión y que el pedido le pertenezca
export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const rutLogueado = session?.user?.rut as string | undefined

  if (!rutLogueado) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado. Debes iniciar sesión.' })
  }

  const body = await readBody(event)
  const codPedido = Number(body.codPedido)

  if (!codPedido || !body.monto || !body.metodoPago) {
    throw createError({ statusCode: 400, statusMessage: 'Faltan datos obligatorios.' })
  }

  const pedidoDb = await prisma.pedido.findUnique({
    where: { codPedido }
  })

  if (!pedidoDb || pedidoDb.rutUsuario !== rutLogueado) {
    throw createError({ statusCode: 403, statusMessage: 'No tienes permiso para abonar a este pedido.' })
  }

  try {
    const nuevoPago = await prisma.pago.create({
      data: {
        codPedido: codPedido,
        monto: Number(body.monto),
        fechaPago: new Date(),
        metodoPago: body.metodoPago,
        estado: 0,
        urlComprobante: body.urlComprobante || null
      }
    })

    return { success: true, pago: nuevoPago }
  } catch (error) {
    throw createError({ statusCode: 500, statusMessage: 'Error al registrar el abono' })
  }
})
