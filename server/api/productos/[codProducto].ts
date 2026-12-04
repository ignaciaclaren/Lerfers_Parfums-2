import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {

  const method = getMethod(event)
  const codProducto = getRouterParam(event, 'codProducto')

  if (!codProducto) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Falta el código del producto.'
    })
  }

  if (method === 'PUT') {

    // AUTORIZACIÓN: mismo portero que las APIs de admin.
    // Va fuera del try/catch para que los 401/403 no se conviertan en 500.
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
      throw createError({ statusCode: 403, statusMessage: 'Se requiere rol de administrador.' })
    }

    try {
      const body = await readBody(event)

      // Todo dentro de una transacción: los datos del producto y la
      // sincronización de categorías quedan atómicos (todo o nada).
      const productoActualizado = await prisma.$transaction(async (tx) => {
        // 1. Actualizamos los datos principales del producto
        const producto = await tx.producto.update({
          where: {
            codProducto: codProducto
          },
          data: {
            nomProducto: body.nom_producto,
            inspiracion: body.inspiracion,
            precio: Number(body.precio),
            sexo: body.sexo,
            activo: Number(body.activo)
          }
        })

        // 2. Sincronizamos la tabla intermedia: borramos TODAS las
        // relaciones actuales del producto y recreamos solo las que
        // vienen en listaCategorias (estado exacto de los checks).
        await tx.productoCategoria.deleteMany({
          where: {
            codProducto: codProducto
          }
        })

        if (Array.isArray(body.listaCategorias) && body.listaCategorias.length > 0) {
          const nuevasRelaciones = body.listaCategorias.map((codCategoria: string) => ({
            codProducto: codProducto,
            codCategoria: codCategoria
          }))

          await tx.productoCategoria.createMany({
            data: nuevasRelaciones
          })
        }

        return producto
      })

      return {
        success: true,
        producto: productoActualizado
      }

    } catch (error) {
      console.error('error al actualizar producto', error)

      throw createError({
        statusCode: 500,
        statusMessage: 'error al actualizar el producto en bd'
      })
    }
  }
})