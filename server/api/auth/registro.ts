import prisma from '../../utils/prisma'
import bcrypt from 'bcryptjs'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { rut, nombre, celular, correo, password } = body

    if (!rut || !nombre || !correo || !password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Faltan campos obligatorios.'
      })
    }

    // Hashear la contraseña antes de guardarla
    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    // Guardar en la tabla usuario
    const nuevoUsuario = await prisma.usuario.create({
      data: {
        rutUsuario: rut,
        nombreUsuario: nombre,
        telefonoCelular: celular || '',
        email: correo,
        passwordHash: passwordHash,
        tipoUsuario: 'cliente' // Por defecto se registran como clientes
      }
    })

    return { success: true, usuario: nuevoUsuario }
  } catch (error: any) {
    if (error.statusCode) throw error
    console.error('Error al registrar:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error al registrar el usuario en la base de datos.'
    })
  }
})