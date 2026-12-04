import prisma from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const rutLogueado = session?.user?.rut as string | undefined

  if (!rutLogueado) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado. Debes iniciar sesión.' })
  }

  const usuarioLogueado = await prisma.usuario.findUnique({
    where: { rutUsuario: rutLogueado },
    select: { tipoUsuario: true }
  })

  if (!usuarioLogueado || usuarioLogueado.tipoUsuario !== 'admin') {
    throw createError({ statusCode: 403, statusMessage: 'Se requiere rol de administrador para modificar pagos.' })
  }

  const idParam = getRouterParam(event, 'id')
  const codPago = parseInt(idParam || '0')
  const body = await readBody(event)

  if (body.estado === undefined) {
    throw createError({ statusCode: 400, statusMessage: 'Se requiere el nuevo estado del pago.' })
  }

  try {
    const pagoActualizado = await prisma.pago.update({
      where: { codPago },
      data: { estado: body.estado }
    })

    return { success: true, pago: pagoActualizado }
  } catch (error) {
    throw createError({ statusCode: 500, statusMessage: 'Error al actualizar el estado del abono' })
  }
})