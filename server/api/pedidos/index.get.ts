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
  const query = getQuery(event)
  const rut = query.rut as string

  if (!rut) {
    throw createError({ statusCode: 400, statusMessage: 'RUT de usuario requerido' })
  }

  const pedidosDb = await prisma.pedido.findMany({
    where: { rutUsuario: rut },
    orderBy: { fechaPedido: 'desc' }
  })

  const mapeoEstados: Record<number, 'pendiente' | 'en proceso' | 'entregado'> = {
    0: 'pendiente',
    1: 'en proceso',
    2: 'entregado'
  }

  return pedidosDb.map(pedido => ({
    numero: `PED-${pedido.codPedido}`,
    fechaRealizado: formatearFecha(pedido.fechaPedido),
    fechaEntrega: formatearFecha(pedido.fechaEstimadaEntrega),
    estado: mapeoEstados[pedido.estado] || 'pendiente',
    total: pedido.totalCobrado
  }))
})