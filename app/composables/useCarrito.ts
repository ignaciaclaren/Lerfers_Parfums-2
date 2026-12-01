// Composable del carrito de pedidos (solo front-end).
// useState de Nuxt garantiza UNA sola instancia del estado,
// compartida entre todas las páginas y componentes de la app.

export interface ItemCarrito {
  codProducto: string
  nombre: string
  precio: number
  cantidad: number
}

// Lo mínimo que el carrito necesita saber de un producto del catálogo
export interface ProductoAgregable {
  codProducto: string
  nombre: string
  precio: number
}

// Clave bajo la que se guarda el carrito en localStorage del navegador
const CLAVE_STORAGE = 'carrito'

export function useCarrito() {
  // Estado global: una única instancia por app (cliente) y por request (servidor)
  const items = useState<ItemCarrito[]>('carrito', () => [])

  // Marca para cargar localStorage una sola vez por sesión de la app
  const hidratado = useState<boolean>('carrito-hidratado', () => false)

  function cargarDesdeStorage() {
    if (hidratado.value) return
    hidratado.value = true

    try {
      const guardado = localStorage.getItem(CLAVE_STORAGE)
      if (guardado) {
        const datos = JSON.parse(guardado)
        if (Array.isArray(datos)) items.value = datos
      }
    } catch {
      // JSON corrupto: se descarta y se arranca con el carrito vacío
      localStorage.removeItem(CLAVE_STORAGE)
    }
  }

  if (import.meta.client) {
    // localStorage solo existe en el navegador. Si hay un componente
    // montándose, esperamos a onMounted para no chocar con la hidratación
    // de SSR (el servidor siempre renderiza el carrito vacío).
    if (getCurrentInstance()) {
      onMounted(cargarDesdeStorage)
    } else {
      cargarDesdeStorage()
    }

    // Persistencia: cada cambio del carrito se guarda en localStorage.
    // deep: true porque modificamos la cantidad de items ya existentes.
    watch(
      items,
      (valor) => {
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(valor))
      },
      { deep: true }
    )
  }

  // Agrega un producto al carrito; si ya estaba, suma 1 a su cantidad
  function agregar(producto: ProductoAgregable) {
    const existente = items.value.find(
      (item) => item.codProducto === producto.codProducto
    )

    if (existente) {
      existente.cantidad++
    } else {
      items.value.push({ ...producto, cantidad: 1 })
    }
  }

  // Elimina un producto completo del carrito
  function quitar(codProducto: string) {
    items.value = items.value.filter(
      (item) => item.codProducto !== codProducto
    )
  }

  // Suma (o resta) `delta` unidades a la cantidad de un producto.
  // Si la cantidad queda en 0 o menos, el producto se quita del carrito.
  function cambiarCantidad(codProducto: string, delta: number) {
    const item = items.value.find((i) => i.codProducto === codProducto)
    if (!item) return

    item.cantidad += delta
    if (item.cantidad <= 0) quitar(codProducto)
  }

  // Vacía el carrito completo
  function vaciar() {
    items.value = []
  }

  // Total en pesos: suma de precio × cantidad de todos los items
  const total = computed(() =>
    items.value.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
  )

  // Unidades totales del carrito (sumando cantidades).
  // Lo usará el badge del icono del navbar (PASO 3).
  const cantidadTotal = computed(() =>
    items.value.reduce((suma, item) => suma + item.cantidad, 0)
  )

  return {
    items,
    total,
    cantidadTotal,
    agregar,
    quitar,
    cambiarCantidad,
    vaciar,
  }
}
