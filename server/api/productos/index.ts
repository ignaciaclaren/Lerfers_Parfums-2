import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const method = getMethod(event)

  if (method === 'GET') {
    try {
      const session = await getUserSession(event)
      const rutLogueado = session?.user?.rut as string | undefined
      
      let esAdmin = false
      
      if (rutLogueado) {
        const usuarioLogueado = await prisma.usuario.findUnique({
          where: { rutUsuario: rutLogueado },
          select: { tipoUsuario: true }
        })
        if (usuarioLogueado?.tipoUsuario === 'admin') {
          esAdmin = true
        }
      }

      const productos = await prisma.producto.findMany({
        where: esAdmin ? undefined : { activo: 1 },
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

  if (method === 'POST') {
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