<script setup lang="ts">

interface ProductoPedido {
  nombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

interface DetallePedido {
  numero: string
  estado: string
  productos: ProductoPedido[]
  pago: {
    total: number
    pagado: number
    saldo: number
  }
}

// Conexión a la API real: el número de pedido viene en la URL (ej: /pedidos/PED-1)
const route = useRoute()

const id = route.params.id

const { data: pedido } = await useFetch<DetallePedido>(
  `/api/pedidos/${id}`
)

</script>


<template>

  <div class="bg-[#f8f6f1] px-6 py-20">

    <div class="mx-auto max-w-5xl">

      <NuxtLink
        to="/pedidos"
        class="text-xs uppercase tracking-[0.15em] text-zinc-500 hover:text-amber-700"
      >
        ← Volver a mis pedidos
      </NuxtLink>


      <!-- NO ENCONTRADO -->

      <div
        v-if="!pedido"
        class="mt-8 bg-white p-10 text-center ring-1 ring-zinc-200"
      >

        <p class="text-lg font-light">
          Pedido no encontrado
        </p>

        <p class="mt-2 text-sm text-zinc-500">
          No existe ese pedido o no tienes permiso para verlo.
        </p>

      </div>


      <template v-else>

        <div class="mt-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">

          <div>

            <p class="text-xs uppercase tracking-[0.3em] text-amber-700">
              Detalle
            </p>

            <h1 class="mt-3 text-4xl font-light">
              Pedido #{{ id }}
            </h1>

          </div>

          <span class="text-xs uppercase tracking-wider text-amber-700">
            {{ pedido.estado }}
          </span>

        </div>


        <div class="mt-10 grid gap-6 lg:grid-cols-3">

          <section class="bg-white p-8 ring-1 ring-zinc-200 lg:col-span-2">

            <h2 class="text-xl font-light">
              Productos
            </h2>

            <div class="mt-8 space-y-5">

              <div
                v-for="(producto, index) in pedido.productos"
                :key="producto.nombre"
                class="flex justify-between"
                :class="index < pedido.productos.length - 1 ? 'border-b border-zinc-200 pb-5' : ''"
              >

                <div>

                  <p class="text-sm">
                    {{ producto.nombre }}
                  </p>

                  <p class="mt-1 text-xs text-zinc-500">
                    {{ producto.cantidad }} {{ producto.cantidad === 1 ? 'unidad' : 'unidades' }}
                  </p>

                </div>

                <p class="text-sm">
                  ${{ producto.subtotal.toLocaleString('es-CL') }}
                </p>

              </div>

              <div
                v-if="pedido.productos.length === 0"
                class="py-8 text-center text-sm text-zinc-500"
              >
                Sin productos registrados.
              </div>

            </div>

          </section>


          <section class="bg-white p-8 ring-1 ring-zinc-200">

            <h2 class="text-xl font-light">
              Pago
            </h2>

            <div class="mt-8 space-y-4 text-sm">

              <div class="flex justify-between">
                <span class="text-zinc-500">Total</span>
                <span>${{ pedido.pago.total.toLocaleString('es-CL') }}</span>
              </div>

              <div class="flex justify-between">
                <span class="text-zinc-500">Pagado</span>
                <span>${{ pedido.pago.pagado.toLocaleString('es-CL') }}</span>
              </div>

              <div class="flex justify-between border-t border-zinc-200 pt-4">
                <span>Saldo</span>
                <span class="font-medium text-amber-700">
                  ${{ pedido.pago.saldo.toLocaleString('es-CL') }}
                </span>
              </div>

            </div>

          </section>

        </div>

      </template>

    </div>

  </div>

</template>