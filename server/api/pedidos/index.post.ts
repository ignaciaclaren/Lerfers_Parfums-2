import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: el pedido se crea para el usuario de la sesión,
  // nunca para un RUT que pueda mandar el cliente en el body.
  const session = await getUserSession(event)
  const rut = session?.user?.rut as string | undefined

  if (!rut) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado. Debes iniciar sesión.' })
  }

  // 2. Validar el carrito que llega del cliente
  const body = await readBody(event)
  const itemsPedido: any[] = Array.isArray(body?.productos) ? body.productos : []

  if (itemsPedido.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'El pedido no tiene productos.' })
  }

  // 3. Precios reales desde la BD: no se confía en el precio del cliente
  const codigos = itemsPedido.map((item) => item.codProducto)
  const productosDb = await prisma.producto.findMany({
    where: { codProducto: { in: codigos } }
  })

  const lineas = itemsPedido.map((item) => {
    const producto = productosDb.find((p) => p.codProducto === item.codProducto)
    if (!producto) {
      throw createError({ statusCode: 400, statusMessage: `Producto no encontrado: ${item.codProducto}` })
    }

    const cantidad = Number(item.cantidad)
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw createError({ statusCode: 400, statusMessage: 'Las cantidades deben ser enteros mayores a 0.' })
    }

    return {
      codProducto: producto.codProducto,
      cantidad,
      precioUnitario: producto.precio
    }
  })

  // 4. Total calculado en el servidor
  const totalCobrado = lineas.reduce(
    (suma, linea) => suma + linea.cantidad * linea.precioUnitario,
    0
  )

  // Comentario opcional (la página limita a 100, la BD a 255)
  const comentario =
    typeof body?.comentario === 'string' && body.comentario.trim()
      ? body.comentario.trim().slice(0, 255)
      : null

  // 5. Crear pedido + detalle en una sola operación
  try {
    const pedidoCreado = await prisma.pedido.create({
      data: {
        rutUsuario: rut,
        estado: 0,
        comentario,
        totalCobrado,
        productos: {
          create: lineas
        }
      }
    })

    return {
      success: true,
      numero: `PED-${pedidoCreado.codPedido}`
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Error al crear pedido:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error al crear el pedido en la base de datos.'
    })
  }
})
