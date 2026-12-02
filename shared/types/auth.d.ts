declare module '#auth-utils' {
  interface User {
    rut: string
    email?: string | null
    nombre: string
    tipo: string
  }
}

export {}
