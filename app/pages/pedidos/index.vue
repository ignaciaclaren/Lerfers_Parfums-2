<script setup lang="ts">

interface Pedido {
  numero: string
  fechaRealizado: string
  fechaEntrega: string
  estado: 'pendiente' | 'en proceso' | 'entregado'
  total: number
}

// DATOS MOCK — solo front-end. El siguiente paso es conectar la API real de pedidos.
// PED-1057 coincide con el detalle de /pedidos/[id] (total $52.970).
const pedidos: Pedido[] = [
  {
    numero: 'PED-1042',
    fechaRealizado: '02 de noviembre de 2026',
    fechaEntrega: '09 de noviembre de 2026',
    estado: 'entregado',
    total: 35980
  },
  {
    numero: 'PED-1057',
    fechaRealizado: '09 de noviembre de 2026',
    fechaEntrega: '16 de noviembre de 2026',
    estado: 'entregado',
    total: 52970
  },
  {
    numero: 'PED-1063',
    fechaRealizado: '15 de noviembre de 2026',
    fechaEntrega: '30 de noviembre de 2026',
    estado: 'en proceso',
    total: 17990
  },
  {
    numero: 'PED-1071',
    fechaRealizado: '21 de noviembre de 2026',
    fechaEntrega: '05 de diciembre de 2026',
    estado: 'pendiente',
    total: 43980
  }
]

const clasesEstado: Record<Pedido['estado'], string> = {
  pendiente: 'bg-zinc-100 text-zinc-600',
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

  <div class="bg-[#f8f6f1] px-6 py-20">

    <div class="mx-auto max-w-4xl">

      <!-- ENCABEZADO -->

      <div class="mb-12">

        <p class="text-xs uppercase tracking-[0.4em] text-amber-700">
          Tus compras
        </p>

        <h1 class="mt-3 text-4xl font-light">
          Mis pedidos
        </h1>

        <p class="mt-4 text-sm text-zinc-500">
          Seguimiento del estado de tus compras.
        </p>

      </div>


      <!-- SIN PEDIDOS: listo para cuando se conecte la API real -->

      <div
        v-if="pedidos.length === 0"
        class="bg-white px-8 py-12 text-center ring-1 ring-zinc-200"
      >

        <p class="text-sm text-zinc-500">
          Aún no tienes pedidos
        </p>

        <NuxtLink
          to="/catalogo"
          class="mt-4 inline-block border-b border-amber-700 pb-1 text-xs uppercase tracking-[0.2em] transition hover:text-amber-700"
        >
          Explorar catálogo
        </NuxtLink>

      </div>


      <!-- LISTA DE PEDIDOS -->

      <div
        v-else
        class="space-y-4"
      >

        <NuxtLink
          v-for="pedido in pedidos"
          :key="pedido.numero"
          :to="`/pedidos/${pedido.numero}`"
          class="block bg-white p-8 ring-1 ring-zinc-200 transition hover:ring-amber-700"
        >

          <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div>

              <p class="text-sm">
                #{{ pedido.numero }}
              </p>

              <p class="mt-1 text-xs text-zinc-500">
                Realizado el {{ pedido.fechaRealizado }}
              </p>

              <p class="mt-0.5 text-xs text-zinc-500">
                Entrega estimada: {{ pedido.fechaEntrega }}
              </p>

            </div>

            <div class="flex items-center justify-between gap-6 md:justify-end">

              <span
                :class="[
                  'inline-flex px-3 py-1 rounded-full text-xs font-semibold',
                  clasesEstado[pedido.estado]
                ]"
              >
                {{ etiquetaEstado[pedido.estado] }}
              </span>

              <p class="text-sm">
                ${{ pedido.total.toLocaleString('es-CL') }}
              </p>

            </div>

          </div>

        </NuxtLink>

      </div>

    </div>

  </div>

</template>
