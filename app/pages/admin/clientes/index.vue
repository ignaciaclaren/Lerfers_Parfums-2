<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: ['auth'] })

interface Cliente {
  rut: string
  nombre: string
  telefono: string
  correo: string
  estado: 'Al día' | 'Deudor'
}

// Conexión a la API real: lista de clientes con su estado de cuenta.
// refresh nos permite recargar la tabla después de borrar a alguien
const { data: clientesData, refresh: recargarClientes } = await useFetch<Cliente[]>('/api/admin/clientes', {
  default: () => []
})

const clientes = computed(() => clientesData.value || [])

const clasesEstado: Record<Cliente['estado'], string> = {
  'Al día': 'bg-green-50 text-green-700',
  'Deudor': 'bg-red-50 text-red-700'
}

const busqueda = ref('')
const filtroEstado = ref<'Todos' | Cliente['estado']>('Todos')

const clientesFiltrados = computed(() => {
  return clientes.value.filter(cliente => {
    const coincideBusqueda =
      cliente.nombre.toLowerCase().includes(busqueda.value.toLowerCase()) ||
      cliente.rut.toLowerCase().includes(busqueda.value.toLowerCase())

    const coincideEstado =
      filtroEstado.value === 'Todos' || cliente.estado === filtroEstado.value

    return coincideBusqueda && coincideEstado
  })
})

const router = useRouter()

function irAFicha(rut: string) {
  router.push(`/admin/clientes/${rut}`)
}

// ===== ELIMINAR CLIENTE (tareita 5) =====

// Interruptor del cuadradito: guarda el cliente en la mira (null = cerrado)
const clienteAEliminar = ref<Cliente | null>(null)

// Mensaje de resultado: éxito o rechazo de la BD
const mensajeBorrado = ref('')

function pedirConfirmacion(cliente: Cliente) {
  clienteAEliminar.value = cliente
}

async function confirmarEliminacion() {
  if (!clienteAEliminar.value) return

  try {
    await $fetch(`/api/admin/clientes/${clienteAEliminar.value.rut}`, {
      method: 'DELETE'
    })

    mensajeBorrado.value = 'Cliente eliminado exitosamente.'
    clienteAEliminar.value = null
    await recargarClientes()
  } catch (error: any) {
    // La BD dijo que no (409) o pasó algo más: mostramos su mensaje
    mensajeBorrado.value =
      error?.data?.statusMessage || 'No se pudo eliminar el cliente.'
    clienteAEliminar.value = null
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-10">

    <!-- MENSAJE DE RESULTADO -->
    <div
      v-if="mensajeBorrado"
      class="flex items-center justify-between gap-4 rounded-xl border border-black/5 bg-white p-4 shadow-sm"
    >
      <p class="text-sm text-gray-700">
        {{ mensajeBorrado }}
      </p>
      <button
        type="button"
        class="text-gray-400 transition hover:text-gray-700"
        @click="mensajeBorrado = ''"
      >
        ✕
      </button>
    </div>

    <!-- ENCABEZADO -->
    <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
      <div>
        <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">
          Gestión
        </p>
        <h2 class="text-3xl font-light mt-2 text-gray-900">
          Clientes
        </h2>
        <p class="text-gray-600 mt-2">
          Administra los clientes y su estado de cuenta.
        </p>
      </div>
    </div>

    <!-- FILTROS -->
    <div class="bg-white border border-black/5 rounded-xl p-5 shadow-sm">
      <div class="flex flex-col md:flex-row gap-4">
        <input
          v-model="busqueda"
          type="text"
          placeholder="Buscar por nombre o RUT..."
          class="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#A08B63]"
        />
        <div class="flex gap-2">
          <button
            @click="filtroEstado = 'Todos'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroEstado === 'Todos'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Todos
          </button>
          <button
            @click="filtroEstado = 'Al día'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroEstado === 'Al día'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Al día
          </button>
          <button
            @click="filtroEstado = 'Deudor'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroEstado === 'Deudor'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Deudores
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
              <th class="px-6 py-4">RUT</th>
              <th class="px-6 py-4">Cliente</th>
              <th class="px-6 py-4">Teléfono</th>
              <th class="px-6 py-4">Correo</th>
              <th class="px-6 py-4">Estado</th>
              <th class="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-black/5">
            <tr
              v-for="cliente in clientesFiltrados"
              :key="cliente.rut"
              class="hover:bg-[#FAF9F6] transition cursor-pointer"
              @click="irAFicha(cliente.rut)"
            >
              <td class="px-6 py-5 text-sm text-gray-600 font-medium">
                {{ cliente.rut }}
              </td>
              <td class="px-6 py-5 text-sm text-gray-900 font-medium">
                {{ cliente.nombre }}
              </td>
              <td class="px-6 py-5 text-sm text-gray-700">
                {{ cliente.telefono }}
              </td>
              <td class="px-6 py-5 text-sm text-gray-700">
                {{ cliente.correo }}
              </td>
              <td class="px-6 py-5">
                <span
                  :class="[
                    'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
                    clasesEstado[cliente.estado]
                  ]"
                >
                  {{ cliente.estado }}
                </span>
              </td>
              <td class="px-6 py-5 text-right">
                <button
                  type="button"
                  class="text-xs font-semibold uppercase tracking-wider text-red-600 transition hover:text-red-800"
                  @click.stop="pedirConfirmacion(cliente)"
                >
                  Eliminar
                </button>
              </td>
            </tr>
            <tr v-if="clientesFiltrados.length === 0">
              <td colspan="6" class="px-6 py-12 text-center text-gray-500">
                No se encontraron clientes.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- CUADRADITO: confirmar eliminación -->
    <div
      v-if="clienteAEliminar"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6"
      @click.self="clienteAEliminar = null"
    >
      <div class="w-full max-w-sm bg-white p-8 text-center shadow-xl">
        <p class="text-sm font-medium text-gray-900">
          ¿Eliminar a {{ clienteAEliminar.nombre }}?
        </p>
        <p class="mt-2 text-xs text-gray-500">
          Esta acción no se puede deshacer. Solo es posible si el cliente
          no tiene pedidos ni deudas asociadas.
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
            @click="clienteAEliminar = null"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>

  </div>
</template>