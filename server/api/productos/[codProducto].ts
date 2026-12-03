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

      // 1. Actualizamos los datos principales del producto
      const productoActualizado = await prisma.producto.update({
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

      // 2. Si vienen categorías en la petición, actualizamos la tabla intermedia
      if (body.listaCategorias) {
        // Borramos las relaciones anteriores de este producto
        await prisma.productoCategoria.deleteMany({
          where: {
            codProducto: codProducto
          }
        })

        // Si hay categorías seleccionadas, creamos las nuevas relaciones
        if (body.listaCategorias.length > 0) {
          const nuevasRelaciones = body.listaCategorias.map((codCategoria: string) => ({
            codProducto: codProducto,
            codCategoria: codCategoria
          }))

          await prisma.productoCategoria.createMany({
            data: nuevasRelaciones
          })
        }
      }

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