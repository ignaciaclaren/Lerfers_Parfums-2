<script setup lang="ts">
import { computed, ref } from 'vue'

const route = useRoute()

const filtroSexo = ref(
  typeof route.query.sexo === 'string'
    ? route.query.sexo
    : 'todos'
)

// Definimos cada categoría con su nombre visible y el código real que viene de la BD
const categorias = [
  { label: 'Todas', value: 'Todas' },
  { label: 'Cítrico', value: 'C1' },      // Cambia 'C1' si en tu BD el código es diferente
  { label: 'Floral', value: 'C2' },       // Cambia 'C2' si en tu BD el código es diferente
  { label: 'Oriental', value: 'C3' },     // Cambia 'C3' si en tu BD el código es diferente
  { label: 'Amaderado', value: 'C4' },    // Cambia 'C4' si en tu BD el código es diferente
  { label: 'Dulce', value: 'C5' }         // Cambia 'C5' si en tu BD el código es diferente
]

const filtroCategoria = ref('Todas')

// Búsqueda por nombre (la misma barra del panel de administración)
const busqueda = ref('')

// Carrito compartido entre páginas (composable del PASO 1)
const { agregar } = useCarrito()

// Sesión del usuario (para saber si puede agregar al carrito)
const { loggedIn } = useUserSession()

// Controla si el aviso "inicia sesión" está visible
const avisoSesion = ref(false)

// Agrega al carrito SOLO si hay sesión; si no, muestra el aviso
function agregarAlCarrito(producto: any) {
  if (!loggedIn.value) {
    avisoSesion.value = true
    return
  }
  agregar(producto)
}

const { data: productosApi } = await useFetch<any[]>('/api/productos', {
  watch: [() => route.query.sexo]
})

const productos = computed(() => {
  if (!productosApi.value) return []
  
  return productosApi.value.map(p => ({
    codProducto: p.codProducto,
    nombre: p.nomProducto,
    precio: p.precio,
    sexo: p.sexo,
    categorias: p.categorias ? p.categorias.map((c: any) => c.codCategoria) : []
  }))
})

const productosFiltrados = computed(() => {
  return productos.value.filter(producto => {
    const coincideSexo =
      filtroSexo.value === 'todos' ||
      producto.sexo.toLowerCase() === filtroSexo.value.toLowerCase()

    const coincideCategoria =
      filtroCategoria.value === 'Todas' ||
      producto.categorias.includes(filtroCategoria.value)

    const coincideBusqueda =
      producto.nombre.toLowerCase().includes(busqueda.value.toLowerCase())

    return coincideSexo && coincideCategoria && coincideBusqueda
  })
})
</script>

<template>
  <div>
    <!-- ENCABEZADO -->
    <section class="bg-[#F7F5F0] px-6 pb-8 pt-16">
      <div class="mx-auto max-w-7xl">
        <div class="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <BotonVolver texto="Volver al inicio" />
            <p class="text-[10px] uppercase tracking-[0.4em] text-[#92713A]">
              Lefer's Parfums
            </p>
            <h1 class="mt-4 text-4xl font-light text-[#171717] md:text-5xl">
              Catálogo
            </h1>
            <p class="mt-4 max-w-xl text-sm leading-6 text-[#77716A]">
              Explora nuestra selección de fragancias.
            </p>
          </div>

          <!-- SEXO -->
          <div class="flex border-b border-[#D8D2C8]">
            <button
              @click="filtroSexo = 'todos'"
              :class="[
                'px-5 pb-3 text-[10px] uppercase tracking-[0.2em] transition',
                filtroSexo === 'todos'
                  ? 'border-b border-[#92713A] text-[#171717]'
                  : 'text-[#918B83] hover:text-[#171717]'
              ]"
            >
              Todos
            </button>
            <button
              @click="filtroSexo = 'hombre'"
              :class="[
                'px-5 pb-3 text-[10px] uppercase tracking-[0.2em] transition',
                filtroSexo === 'hombre'
                  ? 'border-b border-[#92713A] text-[#171717]'
                  : 'text-[#918B83] hover:text-[#171717]'
              ]"
            >
              Hombre
            </button>
            <button
              @click="filtroSexo = 'mujer'"
              :class="[
                'px-5 pb-3 text-[10px] uppercase tracking-[0.2em] transition',
                filtroSexo === 'mujer'
                  ? 'border-b border-[#92713A] text-[#171717]'
                  : 'text-[#918B83] hover:text-[#171717]'
              ]"
            >
              Mujer
            </button>
          </div>
        </div>

        <!-- CATEGORÍAS -->
        <div class="mt-12 border-y border-[#E1DCD3] py-5">
          <div class="flex flex-wrap items-center gap-x-8 gap-y-4">
            <span class="mr-2 text-[9px] uppercase tracking-[0.3em] text-[#92713A]">
              Familia aromática
            </span>
            <button
              v-for="cat in categorias"
              :key="cat.value"
              @click="filtroCategoria = cat.value"
              :class="[
                'text-[12px] transition',
                filtroCategoria === cat.value
                  ? 'text-[#171717] underline decoration-[#92713A] underline-offset-8'
                  : 'text-[#8A847C] hover:text-[#171717]'
              ]"
            >
              {{ cat.label }}
            </button>

            <!-- BUSCADOR (la misma barra del panel de administración) -->
            <input
              v-model="busqueda"
              type="text"
              placeholder="Buscar producto..."
              class="ml-auto w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#A08B63] sm:w-64"
            />
          </div>
        </div>
      </div>
    </section>

    <section class="bg-white px-6 py-12">
      <div class="mx-auto max-w-7xl">
        <div class="mb-6 flex items-center justify-between">
          <p class="text-[10px] uppercase tracking-[0.25em] text-[#918B83]">
            {{ productosFiltrados.length }} fragancias
          </p>
          <p class="text-[10px] uppercase tracking-[0.2em] text-[#918B83]">
            Lefer's Parfums
          </p>
        </div>

        <div class="border-t border-[#DCD7CF]">
          <div
            v-for="producto in productosFiltrados"
            :key="producto.nombre"
            class="group grid grid-cols-1 gap-4 border-b border-[#DCD7CF] py-6 transition md:grid-cols-[1fr_1fr_auto] md:items-center"
          >
            <!-- NOMBRE -->
            <div>
              <p class="text-[16px] text-[#171717]">
                {{ producto.nombre }}
              </p>
              <p class="mt-2 text-[9px] uppercase tracking-[0.18em] text-[#92713A]">
                {{ producto.sexo }}
              </p>
            </div>

            <!-- CATEGORÍAS -->
            <div class="flex flex-wrap gap-2">
              <span
                v-for="catCod in producto.categorias"
                :key="catCod"
                class="text-[10px] text-[#8A847C]"
              >
                {{ catCod }}
              </span>
            </div>

            <!-- PRECIO -->
            <div class="flex items-center justify-between gap-8 md:justify-end">
              <span class="text-sm text-[#171717]">
                ${{ producto.precio.toLocaleString('es-CL') }}
              </span>
              <button
                type="button"
                class="border border-[#171717] px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#171717] opacity-0 transition group-hover:opacity-100 hover:border-[#92713A] hover:text-[#92713A]"
                @click="agregarAlCarrito(producto)"
              >
                Agregar
              </button>
            </div>
          </div>
        </div>

        <div
          v-if="productosFiltrados.length === 0"
          class="py-20 text-center"
        >
          <p class="text-sm text-[#77716A]">
            No encontramos perfumes con estos filtros.
          </p>
        </div>
      </div>
    </section>

    <!-- AVISO: necesitas sesión para agregar al carrito -->
    <div
      v-if="avisoSesion"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
      @click.self="avisoSesion = false"
    >

      <div class="w-full max-w-sm bg-white p-8 text-center shadow-xl">

        <p class="text-sm font-medium text-zinc-900">
          Necesitas una cuenta para hacer tus pedidos
        </p>

        <p class="mt-2 text-xs text-zinc-500">
          Inicia sesión o regístrate para agregar productos a tu pedido.
        </p>

        <div class="mt-6 flex flex-col gap-3">

          <NuxtLink
            to="/login"
            class="border border-zinc-900 px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-zinc-900 transition hover:border-amber-700 hover:text-amber-700"
          >
            Iniciar sesión
          </NuxtLink>

          <NuxtLink
            to="/registro"
            class="bg-zinc-900 px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-zinc-700"
          >
            Registrarme
          </NuxtLink>

          <button
            type="button"
            class="text-xs text-zinc-400 underline-offset-4 hover:underline"
            @click="avisoSesion = false"
          >
            Seguir mirando el catálogo
          </button>

        </div>

      </div>

    </div>

  </div>
</template>