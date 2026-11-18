import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  try {
    const categorias = await prisma.categoria.findMany({
      orderBy: {
        codCategoria: 'asc'
      }
    })

    return categorias

  } catch (error) {

    console.error('Error al obtener categorías:', error)

    throw createError({
      statusCode: 500,
      statusMessage: 'Error al obtener las categorías.'
    })

  }
})