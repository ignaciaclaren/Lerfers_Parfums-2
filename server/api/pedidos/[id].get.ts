import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const idParam = getRouterParam(event, 'id')
  const codPedido = parseInt(idParam?.replace('PED-', '') || '0')

  const pedidoDb = await prisma.pedido.findUnique({
    where: { codPedido },
    include: {
      productos: {
        include: { producto: true }
      },
      pagos: true
    }
  })

  if (!pedidoDb) {
    throw createError({ statusCode: 404, statusMessage: 'Pedido no encontrado' })
  }

  const mapeoEstados: Record<number, string> = {
    0: 'Pendiente',
    1: 'En proceso',
    2: 'Entregado'
  }

  const totalPagado = pedidoDb.pagos.reduce((suma, pago) => suma + pago.monto, 0)
  const saldoPendiente = pedidoDb.totalCobrado - totalPagado

  return {
    numero: `PED-${pedidoDb.codPedido}`,
    estado: mapeoEstados[pedidoDb.estado] || 'Pendiente',
    productos: pedidoDb.productos.map(item => ({
      nombre: item.producto.nomProducto,
      cantidad: item.cantidad,
      precioUnitario: item.precioUnitario,
      subtotal: item.cantidad * item.precioUnitario
    })),
    pago: {
      total: pedidoDb.totalCobrado,
      pagado: totalPagado,
      saldo: saldoPendiente
    }
  }
})