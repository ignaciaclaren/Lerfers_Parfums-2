<script setup>
// Footer vive en layouts/, no en components/, así que se importa explícito
import Footer from './footer.vue'

// Carrito compartido (composable): unidades totales para el badge
const { cantidadTotal } = useCarrito()
</script>

<template>
  <div class="min-h-screen bg-[#F7F5F0] text-[#171717]">

    <!-- Solo el carrito arriba a la derecha: lleva al pedido -->
    <NuxtLink
      to="/pedidos/nuevo"
      class="fixed right-4 top-4 z-50 rounded-full border border-zinc-200 bg-white p-2.5 text-zinc-600 transition hover:border-amber-700 hover:text-amber-700"
      aria-label="Ver mi pedido"
    >
      <svg
        class="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <!-- canasta y mango -->
        <path d="M3 4h2.5l2 11.5h10l1.5-7.5H6.2" />
        <!-- ruedas -->
        <circle cx="10.5" cy="19" r="1.4" />
        <circle cx="16.5" cy="19" r="1.4" />
      </svg>

      <!-- Badge: unidades totales; oculto si el carrito está vacío -->
      <span
        v-if="cantidadTotal > 0"
        class="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-700 px-1 text-[9px] font-semibold leading-none text-white"
      >
        {{ cantidadTotal }}
      </span>
    </NuxtLink>

    <main>
      <slot />
    </main>

    <Footer />

  </div>
</template>