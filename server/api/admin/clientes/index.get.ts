import prisma from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: el portero (patrón del panel de pedidos)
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

  // 2. LISTA: solo clientes, con sus pedidos y los pagos de cada pedido
  const clientesDb = await prisma.usuario.findMany({
    where: { tipoUsuario: 'cliente' },
    include: { pedidos: { include: { pagos: true } } },
    orderBy: { nombreUsuario: 'asc' }
  })

  // 3. CÁLCULO: debe = (suma de sus pedidos) - (suma de sus pagos)
  return clientesDb.map((cliente) => {
    const totalPedidos = cliente.pedidos.reduce((suma, p) => suma + p.totalCobrado, 0)
    const totalPagos = cliente.pedidos.reduce(
      (suma, p) => suma + p.pagos.reduce((s, pago) => s + pago.monto, 0), 0
    )
    const deuda = totalPedidos - totalPagos
    return {
      rut: cliente.rutUsuario,
      nombre: cliente.nombreUsuario,
      telefono: cliente.telefonoCelular || 'Sin teléfono',
      correo: cliente.email || 'Sin correo',
      deuda,
      estado: deuda > 0 ? 'Deudor' : 'Al día'
    }
  })
})