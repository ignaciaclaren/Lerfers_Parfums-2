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
  items: ItemPedido[]
}

const route = useRoute()
const idParam = route.params.id

// Reutilizamos el endpoint de cliente que ya trae el detalle completo
const { data: detalleData } = await useFetch(`/api/pedidos/${idParam}`)

const pedido = computed<Pedido | null>(() => {
  if (!detalleData.value) return null
  
  return {
    id: parseInt(String(idParam).replace('PED-', '')),
    numero: detalleData.value.numero.replace('PED-', ''),
    cliente: 'Usuario Registrado', 
    rut: '-',
    telefono: '-',
    fechaEnvio: detalleData.value.fechaEntrega,
    estado: detalleData.value.estado.toLowerCase() as 'pendiente' | 'en proceso' | 'entregado',
    comentario: null,
    items: detalleData.value.productos.map((p: any) => ({
      nombre: p.nombre,
      cantidad: p.cantidad,
      precio: p.precioUnitario
    }))
  }
})

const total = computed(() => {
  return pedido.value?.items.reduce((suma, item) => suma + item.cantidad * item.precio, 0) ?? 0
})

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
</script>


<template>

  <div class="mx-auto max-w-6xl space-y-10">

    <!-- VOLVER -->

    <BotonVolver
      texto="Volver"
      ruta-fallback="/admin/pedidos"
    />


    <!-- NO ENCONTRADO -->

    <div
      v-if="!pedido"
      class="bg-white border border-black/5 rounded-xl p-10 shadow-sm text-center"
    >

      <p class="text-lg font-medium text-gray-900">
        Pedido no encontrado
      </p>

      <p class="text-sm text-gray-500 mt-2">
        No existe un pedido con ese identificador.
      </p>

    </div>


    <template v-else>

      <!-- ENCABEZADO -->

      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-5">

        <div>

          <p class="text-xs uppercase tracking-[0.2em] text-[#A08B63]">
            Ventas
          </p>

          <h2 class="text-3xl font-light mt-2 text-gray-900">
            Pedido #{{ pedido.numero }}
          </h2>

          <p class="text-gray-600 mt-2">
            Detalle del pedido de {{ pedido.cliente }}.
          </p>

        </div>

        <span
          :class="[
            'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
            clasesEstado[pedido.estado]
          ]"
        >
          {{ etiquetaEstado[pedido.estado] }}
        </span>

      </div>


      <!-- DATOS DEL CLIENTE Y ENVÍO -->

      <div class="grid gap-6 md:grid-cols-2">

        <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">

          <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4">
            <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">
              Datos del cliente
            </p>
          </div>

          <div class="px-6 py-5 space-y-4">

            <div>
              <p class="text-xs text-gray-500">Nombre</p>
              <p class="text-sm text-gray-900 font-medium mt-1">
                {{ pedido.cliente }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-500">RUT</p>
              <p class="text-sm text-gray-900 font-medium mt-1">
                {{ pedido.rut }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-500">Teléfono</p>
              <p class="text-sm text-gray-900 font-medium mt-1">
                {{ pedido.telefono }}
              </p>
            </div>

          </div>

        </div>


        <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">

          <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4">
            <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">
              Envío
            </p>
          </div>

          <div class="px-6 py-5 space-y-4">

            <div>
              <p class="text-xs text-gray-500">Fecha de envío</p>
              <p class="text-sm text-gray-900 font-medium mt-1">
                {{ pedido.fechaEnvio }}
              </p>
            </div>

            <div>
              <p class="text-xs text-gray-500">Estado</p>
              <p class="mt-2">
                <span
                  :class="[
                    'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
                    clasesEstado[pedido.estado]
                  ]"
                >
                  {{ etiquetaEstado[pedido.estado] }}
                </span>
              </p>
            </div>

          </div>

        </div>

      </div>


      <!-- COMENTARIO DEL CLIENTE -->

      <div
        v-if="pedido.comentario"
        class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm"
      >

        <div class="border-b border-black/5 bg-[#FAF9F6] px-6 py-4">
          <p class="text-xs uppercase tracking-wider text-gray-600 font-semibold">
            Comentario del cliente
          </p>
        </div>

        <p class="px-6 py-5 text-sm text-gray-700">
          {{ pedido.comentario }}
        </p>

      </div>


      <!-- PERFUMES PEDIDOS -->

      <div class="bg-white border border-black/5 rounded-xl overflow-hidden shadow-sm">

        <div class="overflow-x-auto">

          <table class="w-full">

            <thead class="bg-[#FAF9F6] border-b border-black/5">

              <tr class="text-left text-xs uppercase tracking-wider text-gray-600 font-semibold">

                <th class="px-6 py-4">Perfume</th>
                <th class="px-6 py-4">Cantidad</th>
                <th class="px-6 py-4">Precio unitario</th>

              </tr>

            </thead>


            <tbody class="divide-y divide-black/5">

              <tr
                v-for="item in pedido.items"
                :key="item.nombre"
                class="hover:bg-[#FAF9F6] transition"
              >

                <td class="px-6 py-5 text-sm font-medium text-gray-900">
                  {{ item.nombre }}
                </td>

                <td class="px-6 py-5 text-sm text-gray-700">
                  {{ item.cantidad }}
                </td>

                <td class="px-6 py-5 text-sm font-semibold text-gray-900">
                  ${{ item.precio.toLocaleString('es-CL') }}
                </td>

              </tr>

            </tbody>

          </table>

        </div>

        <div class="flex items-center justify-end gap-3 border-t border-black/5 bg-[#FAF9F6] px-6 py-5">

          <span class="text-sm uppercase tracking-wider text-gray-600 font-semibold">
            Total
          </span>

          <span class="text-lg font-semibold text-gray-900">
            ${{ total.toLocaleString('es-CL') }}
          </span>

        </div>

      </div>

    </template>

  </div>

</template>
