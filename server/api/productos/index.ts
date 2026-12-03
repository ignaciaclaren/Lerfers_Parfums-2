import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const method = getMethod(event)

  // 1. GET: Listar todos los productos incluyendo sus categorías
  if (method === 'GET') {
    try {
      const productos = await prisma.producto.findMany({
        include: {
          categorias: {
            include: {
              categoria: true
            }
          }
        }
      })
      return productos
    } catch (error) {
      console.error('Error al listar productos:', error)
      throw createError({
        statusCode: 500,
        statusMessage: 'Error al obtener los productos de la BD'
      })
    }
  }

  // 2. POST: Crear un producto nuevo con sus categorías (solo admin)
  if (method === 'POST') {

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

      const nuevoProducto = await prisma.producto.create({
        data: {
          codProducto: body.cod_producto,
          nomProducto: body.nom_producto,
          inspiracion: body.inspiracion,
          precio: Number(body.precio),
          sexo: body.sexo,
          activo: Number(body.activo),
          // Guardamos las categorías seleccionadas en la tabla intermedia
          categorias: {
            create: (body.listaCategorias || []).map((codCat: string) => ({
              categoria: {
                connect: { codCategoria: codCat }
              }
            }))
          }
        }
      })

      return {
        success: true,
        producto: nuevoProducto
      }
    } catch (error) {
      console.error('Error al crear producto:', error)
      throw createError({
        statusCode: 500,
        statusMessage: 'Error al crear el producto en la BD'
      })
    }
  }
})