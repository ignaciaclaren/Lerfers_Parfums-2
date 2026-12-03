import prisma from '../../../utils/prisma'

const formatearFecha = (fecha: Date | null) => {
  if (!fecha) return 'Por definir'
  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(fecha)
}

const mapeoEstados: Record<number, 'pendiente' | 'en proceso' | 'entregado'> = {
  0: 'pendiente',
  1: 'en proceso',
  2: 'entregado'
}

export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: mismo portero de la lista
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

  // 2. Buscar el cliente por el RUT que viene en la URL
  const rutPedido = getRouterParam(event, 'id')
  if (!rutPedido) {
    throw createError({ statusCode: 400, statusMessage: 'Falta el RUT del cliente.' })
  }

  const cliente = await prisma.usuario.findUnique({
    where: { rutUsuario: rutPedido },
    include: { pedidos: { orderBy: { fechaPedido: 'desc' } } }
  })

  // Si no existe (o es un admin que se coló), respondemos 404
  if (!cliente || cliente.tipoUsuario !== 'cliente') {
    throw createError({ statusCode: 404, statusMessage: 'Cliente no encontrado.' })
  }

  // 3. Cálculo de deuda (igual que en la lista)
  const totalPedidos = cliente.pedidos.reduce((suma, p) => suma + p.totalCobrado, 0)
  const deuda = totalPedidos // en la ficha mostramos el total pedido; el estado se calcula igual
  const estado: 'Deudor' | 'Al día' = deuda > 0 ? 'Deudor' : 'Al día'

  // 4. Formato que espera tu página
  return {
    rut: cliente.rutUsuario,
    nombre: cliente.nombreUsuario,
    telefono: cliente.telefonoCelular || 'Sin teléfono',
    correo: cliente.email || 'Sin correo',
    estado,
    pedidos: cliente.pedidos.map(pedido => ({
      id: pedido.codPedido,
      numero: `PED-${pedido.codPedido}`,
      fecha: formatearFecha(pedido.fechaPedido),
      estado: mapeoEstados[pedido.estado] || 'pendiente',
      total: pedido.totalCobrado
    }))
  }
})