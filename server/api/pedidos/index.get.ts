import prisma from '../../utils/prisma'

const formatearFecha = (fecha: Date | null) => {
  if (!fecha) return 'Por definir'
  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(fecha)
}

export default defineEventHandler(async (event) => {
  // El RUT sale de la sesión del servidor: nadie puede pedir los pedidos de otro usuario
  const session = await getUserSession(event)
  const rut = session?.user?.rut as string | undefined

  if (!rut) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado' })
  }

  const pedidosDb = await prisma.pedido.findMany({
    where: { rutUsuario: rut },
    orderBy: { fechaPedido: 'desc' },
    include: { pagos: true }
  })

  const mapeoEstados: Record<number, 'pendiente' | 'en proceso' | 'entregado' | 'cancelado'> = {
    0: 'pendiente',
    1: 'en proceso',
    2: 'entregado',
    3: 'cancelado'
  }

  return pedidosDb.map(pedido => {
    // Solo los abonos aprobados (estado 1) cuentan como pagado
    const pagado = pedido.pagos
      .filter(pago => pago.estado === 1)
      .reduce((suma, pago) => suma + pago.monto, 0)
    const abonosPendientes = pedido.pagos.filter(pago => pago.estado === 0).length

    return {
      numero: `PED-${pedido.codPedido}`,
      fechaRealizado: formatearFecha(pedido.fechaPedido),
      fechaEntrega: formatearFecha(pedido.fechaEstimadaEntrega),
      estado: mapeoEstados[pedido.estado] || 'pendiente',
      total: pedido.totalCobrado,
      pagado,
      saldo: pedido.totalCobrado - pagado,
      abonosPendientes
    }
  })
})