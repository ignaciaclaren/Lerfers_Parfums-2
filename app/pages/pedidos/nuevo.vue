<template>

  <div class="bg-[#f8f6f1] px-6 py-20">

    <div class="mx-auto max-w-4xl">

      <BotonVolver texto="Volver al catálogo" ruta-fallback="/catalogo" />

      <div class="mb-12">

        <p class="text-xs uppercase tracking-[0.4em] text-amber-700">
          Nuevo pedido
        </p>

        <h1 class="mt-3 text-4xl font-light">
          Crear pedido
        </h1>

        <p class="mt-4 text-sm text-zinc-500">
          Selecciona los perfumes que deseas solicitar.
        </p>

      </div>


      <div class="grid gap-8 lg:grid-cols-3">

        <section class="bg-white p-8 ring-1 ring-zinc-200 lg:col-span-2">

          <h2 class="text-xl font-light">
            Productos
          </h2>

          <div class="mt-8 space-y-4">

            <div class="flex items-center justify-between border-b border-zinc-200 pb-4">

              <div>
                <p class="text-sm">
                  Aroma Intense
                </p>

                <p class="mt-1 text-xs text-zinc-500">
                  Cantidad: 1
                </p>
              </div>

              <p class="text-sm">
                $18.990
              </p>

            </div>

            <div class="flex items-center justify-between border-b border-zinc-200 pb-4">

              <div>
                <p class="text-sm">
                  Éclat Femme
                </p>

                <p class="mt-1 text-xs text-zinc-500">
                  Cantidad: 2
                </p>
              </div>

              <p class="text-sm">
                $33.980
              </p>

            </div>

          </div>

        </section>


        <aside class="bg-zinc-950 p-8 text-white">

          <p class="text-xs uppercase tracking-[0.3em] text-amber-600">
            Resumen
          </p>

          <div class="mt-8 flex justify-between border-b border-zinc-800 pb-4">

            <span class="text-sm text-zinc-400">
              Productos
            </span>

            <span class="text-sm">
              3
            </span>

          </div>

          <div class="mt-5 flex justify-between">

            <span class="text-sm text-zinc-400">
              Total
            </span>

            <span class="text-xl">
              $52.970
            </span>

          </div>

          <button
            class="mt-8 w-full bg-white px-5 py-4 text-xs uppercase tracking-[0.2em] text-zinc-950 transition hover:bg-amber-700 hover:text-white"
          >
            Confirmar pedido
          </button>

        </aside>

      </div>

    </div>

  </div>

</template>