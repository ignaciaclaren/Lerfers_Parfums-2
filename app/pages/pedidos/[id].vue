<script setup lang="ts">

const route = useRoute()

const id = route.params.id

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
          En proceso
        </span>

      </div>


      <div class="mt-10 grid gap-6 lg:grid-cols-3">

        <section class="bg-white p-8 ring-1 ring-zinc-200 lg:col-span-2">

          <h2 class="text-xl font-light">
            Productos
          </h2>

          <div class="mt-8 space-y-5">

            <div class="flex justify-between border-b border-zinc-200 pb-5">

              <div>
                <p class="text-sm">
                  Aroma Intense
                </p>

                <p class="mt-1 text-xs text-zinc-500">
                  1 unidad
                </p>
              </div>

              <p class="text-sm">
                $18.990
              </p>

            </div>

            <div class="flex justify-between">

              <div>
                <p class="text-sm">
                  Éclat Femme
                </p>

                <p class="mt-1 text-xs text-zinc-500">
                  2 unidades
                </p>
              </div>

              <p class="text-sm">
                $33.980
              </p>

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
              <span>$52.970</span>
            </div>

            <div class="flex justify-between">
              <span class="text-zinc-500">Pagado</span>
              <span>$20.000</span>
            </div>

            <div class="flex justify-between border-t border-zinc-200 pt-4">
              <span>Saldo</span>
              <span class="font-medium text-amber-700">
                $32.970
              </span>
            </div>

          </div>

        </section>

      </div>

    </div>

  </div>

</template>