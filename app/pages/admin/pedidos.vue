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

// DATOS MOCK — solo front-end. El siguiente paso es conectar la API real.
const pedidos: Pedido[] = [
  {
    id: 1,
    numero: '1001',
    cliente: 'Camila Rojas',
    rut: '12.845.312-4',
    telefono: '+56 9 8452 1234',
    fechaEnvio: '04 de noviembre de 2026',
    estado: 'pendiente',
    comentario: 'Si es posible, incluir una muestra de Vainille Noire. ¡Gracias!',
    perfumes: ['Aroma Intense x2'],
    items: [
      { nombre: 'Aroma Intense', cantidad: 2, precio: 17990 }
    ],
    total: 35980
  },
  {
    id: 2,
    numero: '1002',
    cliente: 'Matías Fuentes',
    rut: '16.204.785-K',
    telefono: '+56 9 7218 5690',
    fechaEnvio: '07 de noviembre de 2026',
    estado: 'en proceso',
    comentario: 'Es un regalo, ¿podrían enviarlo con envoltorio para regalo?',
    perfumes: ['Éclat Femme', 'Vainille Noire'],
    items: [
      { nombre: 'Éclat Femme', cantidad: 1, precio: 24990 },
      { nombre: 'Vainille Noire', cantidad: 1, precio: 21990 }
    ],
    total: 46980
  },
  {
    id: 3,
    numero: '1003',
    cliente: 'Valentina Muñoz',
    rut: '19.376.204-7',
    telefono: '+56 9 9310 4457',
    fechaEnvio: '10 de noviembre de 2026',
    estado: 'entregado',
    comentario: 'Entregar después de las 18:00 hrs, por favor.',
    perfumes: ['Vainille Noire x2', 'Aroma Intense'],
    items: [
      { nombre: 'Vainille Noire', cantidad: 2, precio: 21990 },
      { nombre: 'Aroma Intense', cantidad: 1, precio: 17990 }
    ],
    total: 61970
  },
  {
    id: 4,
    numero: '1004',
    cliente: 'Sebastián Carrasco',
    rut: '15.938.471-2',
    telefono: '+56 9 6642 0981',
    fechaEnvio: '14 de noviembre de 2026',
    estado: 'pendiente',
    comentario: null,
    perfumes: ['Aroma Intense'],
    items: [
      { nombre: 'Aroma Intense', cantidad: 1, precio: 17990 }
    ],
    total: 17990
  },
  {
    id: 5,
    numero: '1005',
    cliente: 'Fernanda Herrera',
    rut: '13.562.897-5',
    telefono: '+56 9 8875 3342',
    fechaEnvio: '21 de noviembre de 2026',
    estado: 'entregado',
    comentario: 'Dejar el paquete en conserjería si no estoy.',
    perfumes: ['Éclat Femme x2'],
    items: [
      { nombre: 'Éclat Femme', cantidad: 2, precio: 24990 }
    ],
    total: 49980
  },
  {
    id: 6,
    numero: '1006',
    cliente: 'Ignacio Salazar',
    rut: '18.745.123-9',
    telefono: '+56 9 5421 7786',
    fechaEnvio: '27 de noviembre de 2026',
    estado: 'en proceso',
    comentario: null,
    perfumes: ['Vainille Noire', 'Éclat Femme', 'Aroma Intense'],
    items: [
      { nombre: 'Vainille Noire', cantidad: 1, precio: 21990 },
      { nombre: 'Éclat Femme', cantidad: 1, precio: 24990 },
      { nombre: 'Aroma Intense', cantidad: 1, precio: 17990 }
    ],
    total: 64970
  }
]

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
  return pedidos.filter(pedido => {
    const coincideBusqueda =
      pedido.cliente.toLowerCase().includes(busqueda.value.toLowerCase()) ||
      pedido.numero.includes(busqueda.value.trim())

    const coincideEstado =
      filtroEstado.value === 'Todos' ||
      pedido.estado === filtroEstado.value

    return coincideBusqueda && coincideEstado
  })
})

// Pedido seleccionado al hacer clic en una fila: abre el modal de detalle (PASO 2)
const pedidoSeleccionado = ref<Pedido | null>(null)

function abrirDetalle(pedido: Pedido) {
  pedidoSeleccionado.value = pedido
}

function cerrarDetalle() {
  pedidoSeleccionado.value = null
}

// El total del modal se calcula desde los perfumes, así siempre coincide con el detalle.
const totalSeleccionado = computed(() => {
  return pedidoSeleccionado.value?.items.reduce((suma, item) => suma + item.cantidad * item.precio, 0) ?? 0
})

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
              @click="abrirDetalle(pedido)"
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


    <!-- MODAL DE DETALLE DEL PEDIDO -->

    <div
      v-if="pedidoSeleccionado"
      class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-5 backdrop-blur-xs"
    >

      <div
        class="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100"
      >

        <!-- CABECERA DEL MODAL -->

        <div class="flex items-start justify-between gap-4 p-7 border-b border-gray-200">

          <div>

            <h3 class="text-xl font-bold text-gray-900">
              Pedido #{{ pedidoSeleccionado.numero }}
            </h3>

            <p class="text-sm text-gray-600 mt-1">
              Detalle de la compra de {{ pedidoSeleccionado.cliente }}.
            </p>

          </div>

          <div class="flex items-center gap-3">

            <span
              :class="[
                'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
                clasesEstado[pedidoSeleccionado.estado]
              ]"
            >
              {{ etiquetaEstado[pedidoSeleccionado.estado] }}
            </span>

            <button
              type="button"
              @click="cerrarDetalle"
              class="text-2xl leading-none text-gray-400 hover:text-gray-900 transition"
              aria-label="Cerrar detalle"
            >
              ×
            </button>

          </div>

        </div>

        <!-- CONTENIDO DEL MODAL -->

        <div class="p-7 space-y-5">

          <!-- DATOS DEL CLIENTE Y ENVÍO -->

          <div class="grid gap-5 md:grid-cols-2">

            <div>

              <p class="text-xs text-gray-500">Cliente</p>

              <p class="text-sm text-gray-900 font-medium mt-1">
                {{ pedidoSeleccionado.cliente }}
              </p>

            </div>

            <div>

              <p class="text-xs text-gray-500">RUT</p>

              <p class="text-sm text-gray-900 font-medium mt-1">
                {{ pedidoSeleccionado.rut }}
              </p>

            </div>

            <div>

              <p class="text-xs text-gray-500">Teléfono</p>

              <p class="text-sm text-gray-900 font-medium mt-1">
                {{ pedidoSeleccionado.telefono }}
              </p>

            </div>

            <div>

              <p class="text-xs text-gray-500">Fecha de envío</p>

              <p class="text-sm text-gray-900 font-medium mt-1">
                {{ pedidoSeleccionado.fechaEnvio }}
              </p>

            </div>

          </div>


          <!-- COMENTARIO DEL CLIENTE -->

          <div class="border border-black/5 bg-[#FAF9F6] rounded-lg p-4">

            <p class="text-xs uppercase tracking-wider text-gray-500 font-semibold">
              Comentario del cliente
            </p>

            <p
              v-if="pedidoSeleccionado.comentario"
              class="text-sm text-gray-700 mt-2"
            >
              {{ pedidoSeleccionado.comentario }}
            </p>

            <p
              v-else
              class="text-sm text-gray-400 italic mt-2"
            >
              Sin comentario
            </p>

          </div>


          <!-- PERFUMES PEDIDOS -->

          <div class="border border-black/5 rounded-xl overflow-hidden">

            <div class="overflow-x-auto">

              <table class="w-full">

                <thead class="bg-[#FAF9F6] border-b border-black/5">

                  <tr class="text-left text-xs uppercase tracking-wider text-gray-600 font-semibold">

                    <th class="px-4 py-3">Perfume</th>
                    <th class="px-4 py-3">Cantidad</th>
                    <th class="px-4 py-3">Precio unitario</th>
                    <th class="px-4 py-3 text-right">Subtotal</th>

                  </tr>

                </thead>

                <tbody class="divide-y divide-black/5">

                  <tr
                    v-for="item in pedidoSeleccionado.items"
                    :key="item.nombre"
                  >

                    <td class="px-4 py-3 text-sm font-medium text-gray-900">
                      {{ item.nombre }}
                    </td>

                    <td class="px-4 py-3 text-sm text-gray-700">
                      x{{ item.cantidad }}
                    </td>

                    <td class="px-4 py-3 text-sm text-gray-700">
                      ${{ item.precio.toLocaleString('es-CL') }}
                    </td>

                    <td class="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                      ${{ (item.cantidad * item.precio).toLocaleString('es-CL') }}
                    </td>

                  </tr>

                </tbody>

              </table>

            </div>

          </div>


          <!-- TOTAL -->

          <div class="flex items-center justify-between border-t border-gray-200 pt-4">

            <span class="text-sm font-semibold text-gray-600">
              Total
            </span>

            <span class="text-xl font-bold text-gray-900">
              ${{ totalSeleccionado.toLocaleString('es-CL') }}
            </span>

          </div>

        </div>


        <!-- PIE: VOLVER -->

        <div class="flex justify-end gap-3 p-7 border-t border-gray-200">

          <button
            type="button"
            @click="cerrarDetalle"
            class="px-5 py-3 text-sm bg-[#242321] text-white rounded-lg hover:bg-[#343330] font-semibold transition"
          >
            ← Volver
          </button>

        </div>

      </div>

    </div>

  </div>

</template>
