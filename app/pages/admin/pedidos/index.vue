<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: ['auth']
})

interface ItemPedido {
  nombre: string
  cantidad: number
  precio: number
}

interface Pedido {
  id: number
  numero: string
  cliente: string
  rut: string
  telefono: string
  fechaEnvio: string
  estado: 'pendiente' | 'en proceso' | 'entregado'
  comentario: string | null
  perfumes: string[]
  items: ItemPedido[]
  total: number
}

// Conexión al endpoint de administrador
const { data: pedidosData } = await useFetch<Pedido[]>('/api/admin/pedidos', {
  default: () => []
})

const pedidos = computed(() => pedidosData.value || [])

const clasesEstado: Record<Pedido['estado'], string> = {
  pendiente: 'bg-gray-100 text-gray-600',
  'en proceso': 'bg-amber-50 text-amber-700',
  entregado: 'bg-green-50 text-green-700'
}

const etiquetaEstado: Record<Pedido['estado'], string> = {
  pendiente: 'Pendiente',
  'en proceso': 'En proceso',
  entregado: 'Entregado'
}

const busqueda = ref('')
const filtroEstado = ref<'Todos' | Pedido['estado']>('Todos')

const pedidosFiltrados = computed(() => {
  return pedidos.value.filter((pedido) => {
    const coincideBusqueda =
      pedido.cliente.toLowerCase().includes(busqueda.value.toLowerCase()) ||
      pedido.numero.toLowerCase().includes(busqueda.value.toLowerCase().trim())

    const coincideEstado =
      filtroEstado.value === 'Todos' ||
      pedido.estado === filtroEstado.value

    return coincideBusqueda && coincideEstado
  })
})

const router = useRouter()

// La fila abre el DETALLE del pedido (donde están los abonos con Aprobar/Rechazar)
function irADetalle(pedido: Pedido) {
  router.push(`/admin/pedidos/${pedido.numero}`)
}
</script>


<template>

  <div class="mx-auto max-w-6xl space-y-10">

    <!-- ENCABEZADO -->

    <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-5">

      <div>

        <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">
          Ventas
        </p>

        <h2 class="text-3xl font-light mt-2 text-gray-900">
          Pedidos
        </h2>

        <p class="text-gray-600 mt-2">
          Revisa los pedidos de los clientes y su estado de envío.
        </p>

      </div>

    </div>


    <!-- FILTROS -->

    <div class="bg-white border border-black/5 rounded-xl p-5 shadow-sm">

      <div class="flex flex-col md:flex-row gap-4">

        <input
          v-model="busqueda"
          type="text"
          placeholder="Buscar por nombre o número de pedido..."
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
            @click="filtroEstado = 'pendiente'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroEstado === 'pendiente'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Pendientes
          </button>

          <button
            @click="filtroEstado = 'en proceso'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroEstado === 'en proceso'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            En proceso
          </button>

          <button
            @click="filtroEstado = 'entregado'"
            :class="[
              'px-4 py-2 rounded-lg text-sm transition font-medium',
              filtroEstado === 'entregado'
                ? 'bg-[#242321] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            Entregados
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

              <th class="px-6 py-4">Nº Pedido</th>
              <th class="px-6 py-4">Cliente</th>
              <th class="px-6 py-4">RUT</th>
              <th class="px-6 py-4">Fecha de envío</th>
              <th class="px-6 py-4">Estado</th>
              <th class="px-6 py-4">Total</th>

            </tr>

          </thead>


          <tbody class="divide-y divide-black/5">

            <tr
              v-for="pedido in pedidosFiltrados"
              :key="pedido.id"
              class="hover:bg-[#FAF9F6] transition cursor-pointer"
              @click="irADetalle(pedido)"
            >

              <td class="px-6 py-5 text-sm text-gray-600 font-medium">

                <p class="font-medium text-gray-900">
                  #{{ pedido.numero }}
                </p>

                <p class="text-xs text-gray-500 mt-1 max-w-xs">
                  {{ pedido.perfumes.join(', ') }}
                </p>

              </td>


              <td class="px-6 py-5 text-sm text-gray-900 font-medium">
                {{ pedido.cliente }}
              </td>


              <td class="px-6 py-5 text-sm text-gray-700">
                {{ pedido.rut }}
              </td>


              <td class="px-6 py-5 text-sm text-gray-700">
                {{ pedido.fechaEnvio }}
              </td>


              <td class="px-6 py-5">

                <span
                  :class="[
                    'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
                    clasesEstado[pedido.estado]
                  ]"
                >
                  {{ etiquetaEstado[pedido.estado] }}
                </span>

              </td>


              <td class="px-6 py-5 text-sm font-semibold text-gray-900">
                ${{ pedido.total.toLocaleString('es-CL') }}
              </td>

            </tr>

            <tr v-if="pedidosFiltrados.length === 0">

              <td
                colspan="6"
                class="px-6 py-12 text-center text-gray-500"
              >
                No se encontraron pedidos.
              </td>

            </tr>

          </tbody>

        </table>

      </div>

    </div>


  </div>

</template>
