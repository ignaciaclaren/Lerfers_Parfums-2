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