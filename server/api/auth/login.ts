import prisma from '../../utils/prisma'
import bcrypt from 'bcryptjs'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const rut = body?.rut
    const password = body?.password
    
    console.log("rut recibido: ", rut)

    if (!rut || !password) {
      throw createError({ 
        statusCode: 400, 
        statusMessage: "Se necesita RUT y contraseña" 
      })
    }

    const usuario = await prisma.usuario.findUnique({
      where: { rutUsuario: rut },
    })

    if (!usuario) {
      throw createError({ 
        statusCode: 401, 
        statusMessage: "Credenciales no válidas" 
      })
    }

    const passwordValido = await bcrypt.compare(password, usuario.passwordHash)
    if (!passwordValido) {
      throw createError({ 
        statusCode: 401, 
        statusMessage: "Credenciales no válidas" 
      })
    }

    // Guardar sesión para cualquier usuario válido (cliente o admin)
    if (typeof setUserSession === 'function') {
      await setUserSession(event, {
        user: {
          rut: usuario.rutUsuario,
          email: usuario.email,
          nombre: usuario.nombreUsuario,
          tipo: usuario.tipoUsuario,
        },
      })
    }

    // Devolvemos el tipo de usuario para que el frontend sepa a dónde redirigir
    return { 
      ok: true, 
      tipoUsuario: usuario.tipoUsuario,
      redirect: usuario.tipoUsuario === 'admin' ? '/admin/productos' : '/catalogo',
      mensaje: "Login exitoso" 
    }

  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error("Error en login:", error)
    throw createError({
      statusCode: 500,
      statusMessage: "Error interno en el servidor"
    })
  }
})