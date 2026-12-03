interface ToastItem {
  id: number
  tipo: 'exito' | 'error'
  mensaje: string
}

// Estado compartido: todas las páginas usan la misma lista de toasts
export function useToast() {
  const toasts = useState<ToastItem[]>('toasts', () => [])

  function cerrar(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function mostrar(tipo: 'exito' | 'error', mensaje: string) {
    const id = Date.now() + Math.random()
    toasts.value.push({ id, tipo, mensaje })
    // Se va solito después de 3,5 segundos
    setTimeout(() => cerrar(id), 3500)
  }

  return {
    toasts,
    cerrar,
    exito: (mensaje: string) => mostrar('exito', mensaje),
    error: (mensaje: string) => mostrar('error', mensaje)
  }
}