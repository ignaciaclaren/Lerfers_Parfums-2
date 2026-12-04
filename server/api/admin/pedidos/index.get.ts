import prisma from '../../../utils/prisma'

const formatearFecha = (fecha: Date | null) => {
  if (!fecha) return 'Por definir'
  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(fecha)
}

export default defineEventHandler(async (event) => {
  // Autorización: la identidad sale de la sesión del servidor, no de un header del cliente
  const session = await getUserSession(event)
  const rutLogueado = session?.user?.rut as string | undefined

  if (!rutLogueado) {
    throw createError({
      statusCode: 401,
      statusMessage: 'No autorizado'
    })
  }

  const usuario = await prisma.usuario.findUnique({
    where: { rutUsuario: rutLogueado },
    select: { tipoUsuario: true }
  })

  if (!usuario || usuario.tipoUsuario !== 'admin') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Se requiere rol de administrador'
    })
  }

  const pedidosDb = await prisma.pedido.findMany({
    orderBy: { fechaPedido: 'desc' },
    include: {
      usuario: true, 
      productos: {
        include: { producto: true }
      }
    }
  })

  const mapeoEstados: Record<number, 'pendiente' | 'en proceso' | 'entregado' | 'cancelado'> = {
    0: 'pendiente',
    1: 'en proceso',
    2: 'entregado',
    3: 'cancelado'
  }

  return pedidosDb.map(pedido => ({
    id: pedido.codPedido,
    numero: `PED-${pedido.codPedido}`,
    cliente: pedido.usuario.nombreUsuario,
    rut: pedido.usuario.rutUsuario,
    telefono: pedido.usuario.telefonoCelular || 'Sin teléfono',
    fechaEnvio: formatearFecha(pedido.fechaEstimadaEntrega),
    estado: mapeoEstados[pedido.estado] || 'pendiente',
    comentario: pedido.comentario,
    perfumes: pedido.productos.map(item => `${item.producto.nomProducto} x${item.cantidad}`),
    items: pedido.productos.map(item => ({
      nombre: item.producto.nomProducto,
      cantidad: item.cantidad,
      precio: item.precioUnitario
    })),
    total: pedido.totalCobrado
  }))
})