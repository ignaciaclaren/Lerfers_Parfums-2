import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { existsSync } from 'fs'

export default defineEventHandler(async (event) => {
  // 1. Requerir sesión por seguridad
  const session = await getUserSession(event)
  if (!session?.user?.rut) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado' })
  }

  // 2. Leer los datos del formulario (la imagen)
  const form = await readMultipartFormData(event)
  if (!form || form.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'No se subió ningún archivo' })
  }

  // 3. Buscar el archivo llamado 'comprobante'
  const file = form.find(f => f.name === 'comprobante')
  if (!file || !file.data) {
    throw createError({ statusCode: 400, statusMessage: 'Archivo no válido' })
  }

  // 4. Generar un nombre único basado en la fecha
  const extension = file.filename?.split('.').pop() || 'jpg'
  const nombreArchivo = `comprobante-${Date.now()}.${extension}`

  // 5. Asegurar que la carpeta exista y guardar el archivo
  const directorioDestino = path.join(process.cwd(), 'public', 'uploads')
  if (!existsSync(directorioDestino)) {
    await mkdir(directorioDestino, { recursive: true })
  }
  
  const rutaDestino = path.join(directorioDestino, nombreArchivo)
  await writeFile(rutaDestino, file.data)

  // 6. Devolver la URL pública para guardarla en la base de datos
  return { url: `/uploads/${nombreArchivo}` }
})