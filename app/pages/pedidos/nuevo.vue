<script setup lang="ts">
const toast = useToast()
import { ref } from 'vue'

// Carrito compartido entre páginas (composable)
const { items, total, cantidadTotal, quitar, cambiarCantidad, vaciar } = useCarrito()

const comentario = ref('')

// Estado de la confirmación del pedido
const confirmado = ref(false)
const numeroPedido = ref('')
const enviando = ref(false)

// Conexión a la API real: crea el pedido en la BD con el carrito actual
async function confirmarPedido() {
  if (enviando.value) return
  enviando.value = true

  try {
    const res = await $fetch<{ success: boolean; numero: string }>('/api/pedidos', {
      method: 'POST',
      body: {
        productos: items.value.map((item) => ({
          codProducto: item.codProducto,
          cantidad: item.cantidad
        })),
        comentario: comentario.value || null
      }
    })

    numeroPedido.value = res.numero
    confirmado.value = true
    vaciar()
    comentario.value = ''
  } catch (error: any) {
    const mensaje = error?.data?.statusMessage || 'No pudimos crear tu pedido. Inténtalo de nuevo.'
    toast.error(mensaje)
  } finally {
    enviando.value = false
  }
}
</script>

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

            <!-- Carrito vacío -->
            <div
              v-if="items.length === 0"
              class="py-12 text-center"
            >
              <p class="text-sm text-zinc-500">
                Tu carrito está vacío.
              </p>
              <NuxtLink
                to="/catalogo"
                class="mt-4 inline-block border-b border-amber-700 pb-1 text-xs uppercase tracking-[0.2em] transition hover:text-amber-700"
              >
                Explorar catálogo
              </NuxtLink>
            </div>

            <!-- Productos del carrito -->
            <div
              v-for="item in items"
              :key="item.codProducto"
              class="flex items-center justify-between border-b border-zinc-200 pb-4"
            >

              <div>
                <p class="text-sm">
                  {{ item.nombre }}
                </p>

                <div class="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                  <span>Cantidad:</span>
                  <button
                    type="button"
                    class="flex h-5 w-5 items-center justify-center border border-zinc-200 transition hover:border-amber-700 hover:text-amber-700"
                    :aria-label="`Restar una unidad de ${item.nombre}`"
                    @click="cambiarCantidad(item.codProducto, -1)"
                  >
                    −
                  </button>
                  <span class="min-w-4 text-center">
                    {{ item.cantidad }}
                  </span>
                  <button
                    type="button"
                    class="flex h-5 w-5 items-center justify-center border border-zinc-200 transition hover:border-amber-700 hover:text-amber-700"
                    :aria-label="`Sumar una unidad de ${item.nombre}`"
                    @click="cambiarCantidad(item.codProducto, 1)"
                  >
                    +
                  </button>
                </div>
              </div>

              <div class="flex items-center gap-4">
                <button
                  type="button"
                  class="text-[9px] uppercase tracking-[0.2em] text-zinc-400 transition hover:text-amber-700"
                  @click="quitar(item.codProducto)"
                >
                  Quitar
                </button>
                <p class="text-sm">
                  ${{ (item.precio * item.cantidad).toLocaleString('es-CL') }}
                </p>
              </div>

            </div>

          </div>

        </section>


        <aside class="bg-zinc-950 p-8 text-white">

          <p class="text-xs uppercase tracking-[0.3em] text-amber-600">
            Resumen
          </p>

          <!-- Pedido confirmado -->
          <div v-if="confirmado">

            <p class="mt-8 text-xl font-light">
              ¡Pedido confirmado!
            </p>

            <p class="mt-3 text-sm text-zinc-400">
              N° de pedido:
              <span class="text-amber-500">
                {{ numeroPedido }}
              </span>
            </p>

            <NuxtLink
              to="/catalogo"
              class="mt-8 inline-block border-b border-amber-600 pb-1 text-xs uppercase tracking-[0.2em] transition hover:text-amber-500"
            >
              Seguir explorando
            </NuxtLink>

          </div>

          <!-- Resumen del carrito -->
          <div v-else>

            <div class="mt-8 flex justify-between border-b border-zinc-800 pb-4">

              <span class="text-sm text-zinc-400">
                Productos
              </span>

              <span class="text-sm">
                {{ cantidadTotal }}
              </span>

            </div>

            <div class="mt-5 flex justify-between">

              <span class="text-sm text-zinc-400">
                Total
              </span>

              <span class="text-xl">
                ${{ total.toLocaleString('es-CL') }}
              </span>

            </div>

            <label
              class="mt-6 block text-xs uppercase tracking-[0.2em] text-zinc-400"
              for="comentario-pedido"
            >
              Comentario (opcional)
            </label>
            <textarea
              id="comentario-pedido"
              v-model="comentario"
              maxlength="100"
              rows="3"
              class="mt-2 w-full resize-none border border-zinc-700 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-600 transition focus:border-amber-600 focus:outline-none"
              placeholder="Ej: sin envoltorio, entregar en recepción…"
            />
            <p class="mt-1 text-right text-[10px] text-zinc-500">
              {{ comentario.length }}/100
            </p>

            <button
              type="button"
              :disabled="items.length === 0 || enviando"
              class="mt-8 w-full bg-white px-5 py-4 text-xs uppercase tracking-[0.2em] text-zinc-950 transition hover:bg-amber-700 hover:text-white disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
              @click="confirmarPedido"
            >
              Confirmar pedido
            </button>

          </div>

        </aside>

      </div>

    </div>

  </div>

</template>