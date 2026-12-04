import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: se necesita sesión (la página de detalle admin y la del cliente usan esta API)
  const session = await getUserSession(event)
  const rutLogueado = session?.user?.rut as string | undefined

  if (!rutLogueado) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado. Debes iniciar sesión.' })
  }

  const idParam = getRouterParam(event, 'id')
  const codPedido = parseInt(idParam?.replace('PED-', '') || '0')

  const pedidoDb = await prisma.pedido.findUnique({
    where: { codPedido },
    include: {
      productos: {
        include: { producto: true }
      },
      pagos: true,
      usuario: true
    }
  })

  if (!pedidoDb) {
    throw createError({ statusCode: 404, statusMessage: 'Pedido no encontrado' })
  }

  // 2. PERMISOS: solo el dueño del pedido o un admin pueden verlo
  const usuarioLogueado = await prisma.usuario.findUnique({
    where: { rutUsuario: rutLogueado },
    select: { tipoUsuario: true }
  })

  const esAdmin = usuarioLogueado?.tipoUsuario === 'admin'
  if (!esAdmin && pedidoDb.rutUsuario !== rutLogueado) {
    throw createError({ statusCode: 403, statusMessage: 'No tienes permiso para ver este pedido.' })
  }

  const mapeoEstados: Record<number, string> = {
    0: 'Pendiente',
    1: 'En proceso',
    2: 'Entregado',
    3: 'Cancelado'
  }

  // REGLA DE NEGOCIO: solo los abonos APROBADOS (estado 1) cuentan como pagado.
  // Pendientes (0) y rechazados (2) se muestran en el historial pero no suman.
  const totalPagado = pedidoDb.pagos
    .filter(pago => pago.estado === 1)
    .reduce((suma, pago) => suma + pago.monto, 0)
  const saldoPendiente = pedidoDb.totalCobrado - totalPagado

  return {
    numero: `PED-${pedidoDb.codPedido}`,
    estado: mapeoEstados[pedidoDb.estado] || 'Pendiente',
    fechaEntregaRaw: pedidoDb.fechaEstimadaEntrega,
    cliente: pedidoDb.usuario.nombreUsuario,
    rut: pedidoDb.usuario.rutUsuario,
    telefono: pedidoDb.usuario.telefonoCelular || 'Sin teléfono',
    productos: pedidoDb.productos.map(item => ({
      nombre: item.producto.nomProducto,
      cantidad: item.cantidad,
      precioUnitario: item.precioUnitario,
      subtotal: item.cantidad * item.precioUnitario
    })),
    comentario: pedidoDb.comentario || null,
    abonos: pedidoDb.pagos.map(pago => ({
      id: pago.codPago,
      monto: pago.monto,
      metodo: pago.metodoPago,
      fecha: pago.fechaPago,
      estado: pago.estado,
      comprobanteUrl: pago.urlComprobante
    })),
    pago: {
      total: pedidoDb.totalCobrado,
      pagado: totalPagado,
      saldo: saldoPendiente
    }
  }
})