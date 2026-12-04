<script setup lang="ts">

import { ref, computed, onMounted } from 'vue'

const toast = useToast()

// Fusionamos layout y middleware en un solo definePageMeta para evitar el error
definePageMeta({
  layout: 'admin',
  middleware: ['auth']
})

interface Producto {
  cod_producto: string
  nom_producto: string
  inspiracion: string
  precio: number
  sexo: 'Hombre' | 'Mujer' | 'Unisex'
  activo: boolean
  listaCategorias: string[]
}

const productos = ref<Producto[]>([])
const categoriasDisponibles = ref<any[]>([])

async function cargarProductos() {
  try {
    const data = await $fetch<any[]>('/api/productos')

    productos.value = data.map(producto => ({
      cod_producto: producto.codProducto,
      nom_producto: producto.nomProducto,
      listaCategorias: producto.categorias
        ? producto.categorias.map((c: any) => c.codCategoria)
        : [],
      inspiracion: producto.inspiracion,
      precio: producto.precio,
      sexo: producto.sexo,
      activo: producto.activo === 1
    }))
  } catch (error) {
    console.error('Error al cargar productos:', error)
  }
}

async function cargarCategorias() {
  try {
    const res = await $fetch<any[]>('/api/categoria')
    if (res && res.length > 0) {
      categoriasDisponibles.value = res
    }
  } catch (error) {
    console.error('Error al cargar categorías:', error)
  }
}

onMounted(() => {
  cargarProductos()
  cargarCategorias()
})

const busqueda = ref('')
const filtroSexo = ref<'Todos' | 'Hombre' | 'Mujer' | 'Unisex'>('Todos')
const mostrarFormulario = ref(false)
const modoEdicion = ref(false)

const formulario = ref<Producto>({
  cod_producto: '',
  nom_producto: '',
  inspiracion: '',
  precio: 0,
  sexo: 'Hombre',
  activo: true,
  listaCategorias: []
})

const productosFiltrados = computed(() => {
  return productos.value.filter(producto => {
    const coincideBusqueda =
      producto.nom_producto
        .toLowerCase()
        .includes(busqueda.value.toLowerCase())

    const coincideSexo =
      filtroSexo.value === 'Todos' ||
      producto.sexo === filtroSexo.value

    return coincideBusqueda && coincideSexo
  })
})

function nuevoProducto() {
  modoEdicion.value = false

  formulario.value = {
    cod_producto: '',
    nom_producto: '',
    inspiracion: '',
    precio: 0,
    sexo: 'Hombre',
    activo: true,
    listaCategorias: []
  }

  mostrarFormulario.value = true
}

function editarProducto(producto: Producto) {
  modoEdicion.value = true

  formulario.value = {
    ...producto,
    listaCategorias: producto.listaCategorias ? [...producto.listaCategorias] : []
  }

  mostrarFormulario.value = true
}

async function guardarProducto() {
  if (!formulario.value.cod_producto.trim()) {
    toast.error('Debes ingresar el código del producto.')
    return
  }

  if (!formulario.value.nom_producto.trim()) {
    toast.error('Debes ingresar el nombre del producto.')
    return
  }

  if (formulario.value.precio <= 0) {
    toast.error('El precio debe ser mayor que 0.')
    return
  }

  try {

    if (modoEdicion.value) {

      await $fetch(`/api/productos/${formulario.value.cod_producto}`, {
        method: 'PUT',
        body: {
          nom_producto: formulario.value.nom_producto,
          inspiracion: formulario.value.inspiracion,
          precio: Number(formulario.value.precio),
          sexo: formulario.value.sexo,
          activo: formulario.value.activo ? 1 : 0,
          listaCategorias: formulario.value.listaCategorias
        }
      })

      toast.exito('¡Producto actualizado con éxito!')

    } else {

      await $fetch('/api/productos', {
        method: 'POST',
        body: {
          cod_producto: formulario.value.cod_producto,
          nom_producto: formulario.value.nom_producto,
          inspiracion: formulario.value.inspiracion,
          precio: Number(formulario.value.precio),
          sexo: formulario.value.sexo,
          activo: formulario.value.activo ? 1 : 0,
          listaCategorias: formulario.value.listaCategorias
        }
      })

      toast.exito('¡Producto creado con éxito!')

    }

    mostrarFormulario.value = false

    await cargarProductos()

  } catch (error) {

    console.error('error al guardar el producto', error)

    toast.error('Hubo un error al guardar el producto en la base de datos (quizás el código ya existe)')

  }
}

async function desactivarProducto(producto: Producto) {
  try {
    await $fetch(`/api/productos/${producto.cod_producto}`, {
      method: 'PUT',
      body: {
        nom_producto: producto.nom_producto,
        inspiracion: producto.inspiracion,
        precio: producto.precio,
        sexo: producto.sexo,
        activo: 0,
        listaCategorias: producto.listaCategorias
      }
    })

    producto.activo = false
    toast.exito('Producto desactivado correctamente')
  } catch (error) {
    console.error('Error al desactivar producto:', error)
    toast.error('Hubo un error al desactivar el producto')
  }
}

// ===== ELIMINAR PRODUCTO =====

// Interruptor del modal: guarda el producto en la mira (null = cerrado)
const productoAEliminar = ref<Producto | null>(null)

function pedirConfirmacionEliminar(producto: Producto) {
  productoAEliminar.value = producto
}

async function confirmarEliminacion() {
  if (!productoAEliminar.value) return

  try {
    await $fetch(`/api/admin/productos/${productoAEliminar.value.cod_producto}`, {
      method: 'DELETE'
    })

    toast.exito('Producto eliminado exitosamente.')
    productoAEliminar.value = null
    await cargarProductos()
  } catch (error: any) {
    // La API dijo que no (ej: 409 porque tiene pedidos) o pasó algo más
    toast.error(
      error?.data?.statusMessage || 'No se pudo eliminar el producto.'
    )
    productoAEliminar.value = null
  }
}

async function activarProducto(producto: Producto) {
  try {
    await $fetch(`/api/productos/${producto.cod_producto}`, {
      method: 'PUT',
      body: {
        nom_producto: producto.nom_producto,
        inspiracion: producto.inspiracion,
        precio: producto.precio,
        sexo: producto.sexo,
        activo: 1,
        listaCategorias: producto.listaCategorias
      }
    })

    producto.activo = true
    toast.exito('Producto activado correctamente')
  } catch (error) {
    console.error('Error al activar producto:', error)
    toast.error('Hubo un error al activar el producto')
  }
}

</script>


<template>

  <div class="mx-auto max-w-6xl space-y-10">

    <!-- ENCABEZADO -->

    <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-5">

      <div>

        <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">
          Catálogo
        </p>

        <h2 class="text-3xl font-light mt-2 text-gray-900">
          Productos
        </h2>

        <p class="text-gray-600 mt-2">
          Administra los perfumes disponibles en el catálogo.
        </p>

      </div>

      <button
        @click="nuevoProducto"
        class="bg-[#242321] text-white px-5 py-3 rounded-lg text-sm hover:bg-[#343330] transition font-medium"
      >
        + Nuevo producto
      </button>

    </div>


    <!-- FILTROS -->

    <div class="bg-white border border-black/5 rounded-xl p-5 shadow-sm">

      <div class="flex flex-col md:flex-row gap-4">

        <input
          v-model="busqueda"
          type="text"
          placeholder="Buscar producto..."
          class="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#A08B63]"
        />

        <div class="flex gap-2">

          <button
            @click="filtroSexo = 'Todos'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroSexo === 'Todos'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Todos
          </button>

          <button
            @click="filtroSexo = 'Hombre'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroSexo === 'Hombre'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Hombre
          </button>

          <button
            @click="filtroSexo = 'Mujer'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroSexo === 'Mujer'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Mujer
          </button>

          <button
            @click="filtroSexo = 'Unisex'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroSexo === 'Unisex'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Unisex
          </button>

        </div>

      </div>

    </div>


    <!-- TABLA -->

    <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">

      <div class="overflow-x-auto">

        <table class="w-full">

          <thead class="bg-[#FAF9F6] border-b border-black/5">

            <tr class="text-left text-xs uppercase tracking-wider text-gray-600 font-semibold">

              <th class="px-6 py-4">Código</th>
              <th class="px-6 py-4">Producto</th>
              <th class="px-6 py-4">Inspiración</th>
              <th class="px-6 py-4">Sexo</th>
              <th class="px-6 py-4">Precio</th>
              <th class="px-6 py-4">Estado</th>
              <th class="px-6 py-4 text-right">Acciones</th>

            </tr>

          </thead>


          <tbody class="divide-y divide-black/5">

            <tr
              v-for="producto in productosFiltrados"
              :key="producto.cod_producto"
              class="hover:bg-[#FAF9F6] transition"
            >

              <td class="px-6 py-5 text-sm text-gray-600 font-medium">
                #{{ producto.cod_producto }}
              </td>


              <td class="px-6 py-5">

                <p class="font-medium text-gray-900">
                  {{ producto.nom_producto }}
                </p>

                <p class="text-xs text-gray-500 mt-1 max-w-xs">
                  {{ producto.listaCategorias.join(', ') }}
                </p>

              </td>


              <td class="px-6 py-5 text-sm text-gray-700">
                {{ producto.inspiracion }}
              </td>


              <td class="px-6 py-5 text-sm text-gray-900 font-medium">
                {{ producto.sexo }}
              </td>


              <td class="px-6 py-5 text-sm font-semibold text-gray-900">
                ${{ producto.precio.toLocaleString('es-CL') }}
              </td>


              <td class="px-6 py-5">

                <span
                  :class="[
                    'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
                    producto.activo
                      ? 'bg-green-50 text-green-700'
                      : 'bg-gray-100 text-gray-600'
                  ]"
                >
                  {{ producto.activo ? 'Activo' : 'Inactivo' }}
                </span>

              </td>


              <td class="px-6 py-5">

                <div class="flex justify-end gap-2">

                  <button
                    @click="editarProducto(producto)"
                    class="px-3 py-2 text-xs border border-gray-300 rounded-lg text-gray-700 hover:border-[#A08B63] hover:text-black transition font-medium"
                  >
                    Editar
                  </button>


                  <button
                    v-if="producto.activo"
                    @click="desactivarProducto(producto)"
                    class="px-3 py-2 text-xs text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition font-medium"
                  >
                    Desactivar
                  </button>


                  <button
                    v-else
                    @click="activarProducto(producto)"
                    class="px-3 py-2 text-xs text-green-600 border border-green-200 rounded-lg hover:bg-green-50 transition font-medium"
                  >
                    Activar
                  </button>

                  <button
                    type="button"
                    class="border border-red-200 bg-red-50 text-red-700 rounded-lg px-3 py-1.5 text-xs font-medium transition hover:bg-red-100"
                    @click.stop="pedirConfirmacionEliminar(producto)"
                  >
                    Eliminar
                  </button>

                </div>

              </td>

            </tr>


            <tr v-if="productosFiltrados.length === 0">

              <td
                colspan="7"
                class="px-6 py-12 text-center text-gray-500"
              >
                No se encontraron productos.
              </td>

            </tr>

          </tbody>

        </table>

      </div>

    </div>


    <!-- FORMULARIO / MODAL -->

    <div
      v-if="mostrarFormulario"
      class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5 backdrop-blur-xs"
    >

      <div
        class="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100"
      >

        <!-- CABECERA DEL FORMULARIO -->

        <div class="p-7 border-b border-gray-200">

          <h3 class="text-xl font-bold text-gray-900">
            {{ modoEdicion ? 'Editar producto' : 'Nuevo producto' }}
          </h3>

          <p class="text-sm text-gray-600 mt-1">
            Completa la información del perfume.
          </p>

        </div>


        <!-- FORMULARIO -->

        <form
          @submit.prevent="guardarProducto"
          class="p-7 space-y-5"
        >

          <!-- CÓDIGO (NUEVO CAMPO) -->
          
          <div>

            <label class="block text-sm font-semibold text-gray-900 mb-2">
              Código del producto
            </label>

            <input
              v-model="formulario.cod_producto"
              type="text"
              :disabled="modoEdicion"
              :class="[
                'w-full border rounded-lg px-4 py-3 text-gray-900 outline-none focus:border-[#A08B63]',
                modoEdicion ? 'bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed' : 'bg-white border-gray-300'
              ]"
              placeholder="Ej: P001"
            />

            <p
              v-if="modoEdicion"
              class="text-xs text-gray-500 mt-1"
            >
              El código no se puede modificar.
            </p>

          </div>


          <!-- NOMBRE -->

          <div>

            <label class="block text-sm font-semibold text-gray-900 mb-2">
              Nombre del producto
            </label>

            <input
              v-model="formulario.nom_producto"
              type="text"
              class="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 outline-none focus:border-[#A08B63] bg-white"
            />

          </div>


          <!-- PRECIO Y SEXO -->

          <div class="grid md:grid-cols-2 gap-5">

            <div>

              <label class="block text-sm font-semibold text-gray-900 mb-2">
                Precio
              </label>

              <input
                v-model.number="formulario.precio"
                type="number"
                min="1"
                class="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 outline-none focus:border-[#A08B63] bg-white"
              />

            </div>


            <div>

              <label class="block text-sm font-semibold text-gray-900 mb-2">
                Sexo
              </label>

              <div class="flex gap-4 mt-3">

                <label class="flex items-center gap-2 cursor-pointer">

                  <input
                    type="radio"
                    v-model="formulario.sexo"
                    value="Hombre"
                    class="text-[#A08B63] focus:ring-[#A08B63]"
                  />

                  <span class="text-sm text-gray-700">Hombre</span>

                </label>


                <label class="flex items-center gap-2 cursor-pointer">

                  <input
                    type="radio"
                    v-model="formulario.sexo"
                    value="Mujer"
                    class="text-[#A08B63] focus:ring-[#A08B63]"
                  />

                  <span class="text-sm text-gray-700">Mujer</span>

                </label>


                <label class="flex items-center gap-2 cursor-pointer">

                  <input
                    type="radio"
                    v-model="formulario.sexo"
                    value="Unisex"
                    class="text-[#A08B63] focus:ring-[#A08B63]"
                  />

                  <span class="text-sm text-gray-700">Unisex</span>

                </label>

              </div>

            </div>

          </div>


          <!-- INSPIRACIÓN -->

          <div>

            <label class="block text-sm font-semibold text-gray-900 mb-2">
              Inspiración
            </label>

            <input
              v-model="formulario.inspiracion"
              type="text"
              class="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 outline-none focus:border-[#A08B63] bg-white"
            />

          </div>


          <!-- CATEGORÍAS -->

          <div class="mb-4">

            <label class="block text-sm font-medium text-gray-700 mb-2">
              Categorías del Perfume
            </label>
            
            <div class="grid grid-cols-2 gap-2">

              <div
                v-for="cat in categoriasDisponibles"
                :key="cat.codCategoria"
              >

                <label class="flex items-center space-x-2 text-sm text-gray-700">

                  <input 
                    type="checkbox" 
                    :value="cat.codCategoria" 
                    v-model="formulario.listaCategorias" 
                    class="rounded border-gray-300 text-black focus:ring-black"
                  />

                  <span>{{ cat.nomCategoria }}</span>

                </label>

              </div>

            </div>

          </div>


          <!-- PRODUCTO ACTIVO -->

          <div class="flex items-center gap-3 pt-2">

            <input
              id="activo"
              v-model="formulario.activo"
              type="checkbox"
              class="w-5 h-5 text-black border-gray-400 rounded focus:ring-black"
            />

            <label
              for="activo"
              class="text-sm font-semibold text-gray-900 cursor-pointer"
            >
              Producto activo
            </label>

          </div>


          <!-- BOTONES -->

          <div class="flex justify-end gap-3 pt-5 border-t border-gray-200">

            <button
              type="button"
              @click="mostrarFormulario = false"
              class="px-5 py-3 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-semibold transition"
            >
              Cancelar
            </button>

            <button
              type="submit"
              class="px-5 py-3 text-sm bg-[#242321] text-white rounded-lg hover:bg-[#343330] font-semibold transition"
            >
              {{ modoEdicion ? 'Guardar cambios' : 'Crear producto' }}
            </button>

          </div>

        </form>

      </div>

    </div>

    <!-- MODAL: confirmar eliminación -->
    <div
      v-if="productoAEliminar"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
      @click.self="productoAEliminar = null"
    >
      <div class="w-full max-w-sm bg-white p-8 text-center shadow-xl">
        <p class="text-sm font-medium text-gray-900">
          ¿Eliminar el producto {{ productoAEliminar.nom_producto }}?
        </p>
        <p class="mt-2 text-xs text-gray-500">
          Esta acción no se puede deshacer. Solo es posible si el producto
          no tiene pedidos asociados.
        </p>
        <div class="mt-6 flex flex-col gap-3">
          <button
            type="button"
            class="bg-red-600 px-4 py-2.5 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-red-800"
            @click="confirmarEliminacion"
          >
            Sí, eliminar
          </button>
          <button
            type="button"
            class="text-xs text-zinc-400 underline-offset-4 hover:underline"
            @click="productoAEliminar = null"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>

  </div>

</template>