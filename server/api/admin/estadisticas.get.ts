import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  // 1. AUTORIZACIÓN: mismo portero de siempre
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

  // 2. PEDIDOS PENDIENTES: estado 0 (los "en proceso" no, esos ya están en camino)
  const pedidosPendientes = await prisma.pedido.count({
    where: { estado: 0 }
  })

  // 3. CLIENTES REGISTRADOS: solo los de tipo 'cliente' (los admin no cuentan)
  const clientesRegistrados = await prisma.usuario.count({
    where: { tipoUsuario: 'cliente' }
  })

  // 4. CLIENTES CON DEUDA: los que suman totalCobrado > 0,
  //    la misma cuenta que usa la lista de clientes (para que nunca se contradigan)
  const gruposDeuda = await prisma.pedido.groupBy({
    by: ['rutUsuario'],
    _sum: { totalCobrado: true },
    having: { totalCobrado: { _sum: { gt: 0 } } }
  })

  const clientesConDeuda = gruposDeuda.length

  return {
    pedidosPendientes,
    clientesRegistrados,
    clientesConDeuda
  }
})