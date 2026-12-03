<script setup lang="ts">

definePageMeta({
  layout: 'admin',
  middleware: ['auth']
})

interface PedidoCliente {
  id: number
  numero: string
  fecha: string
  estado: 'pendiente' | 'en proceso' | 'entregado'
  total: number
}

interface Cliente {
  rut: string
  nombre: string
  telefono: string
  correo: string
  estado: 'Al día' | 'Deudor'
  pedidos: PedidoCliente[]
}

// Conexión a la API real: el RUT del cliente viene en la URL
// (ej: /admin/clientes/88888888-8 → route.params.id es "88888888-8")
const route = useRoute()

const { data: cliente } = await useFetch<Cliente>(
  `/api/admin/clientes/${route.params.id}`
)

const clasesEstadoCliente: Record<Cliente['estado'], string> = {
  'Al día': 'bg-green-50 text-green-700',
  'Deudor': 'bg-red-50 text-red-700'
}

const clasesEstadoPedido: Record<PedidoCliente['estado'], string> = {
  pendiente: 'bg-gray-100 text-gray-600',
  'en proceso': 'bg-amber-50 text-amber-700',
  entregado: 'bg-green-50 text-green-700'
}

const etiquetaEstadoPedido: Record<PedidoCliente['estado'], string> = {
  pendiente: 'Pendiente',
  'en proceso': 'En proceso',
  entregado: 'Entregado'
}

const router = useRouter()

function irAPedido(id: number) {
  router.push(`/admin/pedidos/${id}`)
}

</script>


<template>

  <div class="mx-auto max-w-6xl space-y-10">

    <!-- VOLVER -->

    <BotonVolver
      texto="Volver"
      ruta-fallback="/admin/clientes"
    />


    <!-- NO ENCONTRADO -->

    <div
      v-if="!cliente"
      class="bg-white border border-black/5 rounded-xl p-10 shadow-sm text-center"
    >

      <p class="text-lg font-medium text-gray-900">
        Cliente no encontrado
      </p>

      <p class="text-sm text-gray-500 mt-2">
        No existe un cliente con ese RUT.
      </p>

    </div>


    <template v-else>

      <!-- ENCABEZADO -->

      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-5">

        <div>

          <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">
            Gestión
          </p>

          <h2 class="text-3xl font-light mt-2 text-gray-900">
            {{ cliente.nombre }}
          </h2>

          <p class="text-gray-600 mt-2">
            Ficha del cliente y su historial de pedidos.
          </p>

        </div>

        <span
          :class="[
            'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
            clasesEstadoCliente[cliente.estado]
          ]"
        >
          {{ cliente.estado }}
        </span>

      </div>


      <!-- DATOS DEL CLIENTE -->

      <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">

        <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4">
          <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">
            Datos del cliente
          </p>
        </div>

        <div class="px-6 py-5 grid gap-5 md:grid-cols-2">

          <div>
            <p class="text-xs text-gray-500">Nombre</p>
            <p class="text-sm text-gray-900 font-medium mt-1">
              {{ cliente.nombre }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">RUT</p>
            <p class="text-sm text-gray-900 font-medium mt-1">
              {{ cliente.rut }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Teléfono</p>
            <p class="text-sm text-gray-900 font-medium mt-1">
              {{ cliente.telefono }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-500">Correo</p>
            <p class="text-sm text-gray-900 font-medium mt-1">
              {{ cliente.correo }}
            </p>
          </div>

        </div>

      </div>


      <!-- HISTORIAL DE PEDIDOS -->

      <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">

        <div class="overflow-x-auto">

          <table class="w-full">

            <thead class="bg-[#FAF9F6] border-b border-black/5">

              <tr class="text-left text-xs uppercase tracking-wider text-gray-600 font-semibold">

                <th class="px-6 py-4">Nº Pedido</th>
                <th class="px-6 py-4">Fecha</th>
                <th class="px-6 py-4">Estado</th>
                <th class="px-6 py-4">Total</th>

              </tr>

            </thead>


            <tbody class="divide-y divide-black/5">

              <tr
                v-for="pedido in cliente.pedidos"
                :key="pedido.id"
                class="hover:bg-[#FAF9F6] transition cursor-pointer"
                @click="irAPedido(pedido.id)"
              >

                <td class="px-6 py-5 text-sm font-medium text-gray-900">
                  #{{ pedido.numero }}
                </td>

                <td class="px-6 py-5 text-sm text-gray-700">
                  {{ pedido.fecha }}
                </td>

                <td class="px-6 py-5">

                  <span
                    :class="[
                      'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
                      clasesEstadoPedido[pedido.estado]
                    ]"
                  >
                    {{ etiquetaEstadoPedido[pedido.estado] }}
                  </span>

                </td>

                <td class="px-6 py-5 text-sm font-semibold text-gray-900">
                  ${{ pedido.total.toLocaleString('es-CL') }}
                </td>

              </tr>

              <tr v-if="cliente.pedidos.length === 0">

                <td
                  colspan="4"
                  class="px-6 py-12 text-center text-gray-500"
                >
                  Sin pedidos registrados.
                </td>

              </tr>

            </tbody>

          </table>

        </div>

      </div>

    </template>

  </div>

</template>