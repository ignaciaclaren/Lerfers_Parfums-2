<script setup lang="ts">
// Carrito compartido (composable): unidades totales para el badge
// y vaciar() para limpiarlo al cerrar sesión
const { cantidadTotal, vaciar } = useCarrito()

// Sesión actual del usuario (nuxt-auth-utils): loggedIn y user son reactivos
// y se comparten en toda la app, igual que en el middleware auth.
// clear() cierra la sesión en el servidor y borra la cookie.
const { loggedIn, user, clear } = useUserSession()

// Cierra la sesión del usuario y vuelve al inicio.
// Se vacía el carrito primero: sus artículos no sobreviven al logout.
async function cerrarSesion() {
  vaciar()
  await clear()
  navigateTo('/')
}
</script>

<template>
  <header class="border-b border-zinc-200 bg-white">
    <nav class="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

      <!-- LOGO -->
      <NuxtLink
        to="/"
        class="group flex flex-col leading-none"
      >
        <span class="text-lg font-semibold tracking-[0.25em] text-zinc-950">
          LEFER'S
        </span>

        <span class="mt-1 text-[9px] tracking-[0.45em] text-amber-700">
          PARFUMS
        </span>
      </NuxtLink>


      <!-- NAVEGACIÓN -->
      <div class="hidden items-center gap-8 md:flex">

        <NuxtLink
          to="/"
          class="text-xs uppercase tracking-[0.15em] text-zinc-600 transition hover:text-amber-700"
        >
          Inicio
        </NuxtLink>

        <NuxtLink
          to="/catalogo"
          class="text-xs uppercase tracking-[0.15em] text-zinc-600 transition hover:text-amber-700"
        >
          Catálogo
        </NuxtLink>

        <!-- Oculto para el admin: los pedidos son de los clientes -->
        <NuxtLink
          v-if="user?.tipo !== 'admin'"
          to="/pedidos"
          class="text-xs uppercase tracking-[0.15em] text-zinc-600 transition hover:text-amber-700"
        >
          Mis pedidos
        </NuxtLink>

      </div>


      <!-- ACCIONES -->
      <div class="flex items-center gap-3">

        <!-- CARRITO: lleva al pedido; icono con el número de productos.
             Oculto sin sesión y para el admin: el flujo de compra es de los clientes. -->
        <NuxtLink
          v-if="loggedIn && user?.tipo !== 'admin'"
          to="/pedidos/nuevo"
          class="relative block p-2 text-zinc-600 transition hover:text-amber-700"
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

        <!-- SIN SESIÓN: botones originales -->
        <template v-if="!loggedIn">

          <NuxtLink
            to="/login"
            class="hidden px-4 py-2 text-xs uppercase tracking-[0.15em] text-zinc-700 transition hover:text-amber-700 sm:block"
          >
            Iniciar sesión
          </NuxtLink>

          <NuxtLink
            to="/registro"
            class="border border-zinc-900 bg-zinc-900 px-5 py-2.5 text-xs uppercase tracking-[0.15em] text-white transition hover:border-amber-700 hover:bg-amber-700"
          >
            Registrarse
          </NuxtLink>

        </template>

        <!-- CON SESIÓN: nombre del usuario + acceso según su rol -->
        <template v-else>

          <span class="hidden px-4 py-2 text-xs text-zinc-600 sm:block">
            {{ user?.nombre }}
          </span>

          <!-- ADMIN: acceso al panel de administración -->
          <NuxtLink
            v-if="user?.tipo === 'admin'"
            to="/admin"
            class="border border-zinc-900 bg-zinc-900 px-5 py-2.5 text-xs uppercase tracking-[0.15em] text-white transition hover:border-amber-700 hover:bg-amber-700"
          >
            Panel de administración
          </NuxtLink>

          <!-- CLIENTE: acceso a sus pedidos -->
          <NuxtLink
            v-else
            to="/pedidos"
            class="border border-zinc-900 bg-zinc-900 px-5 py-2.5 text-xs uppercase tracking-[0.15em] text-white transition hover:border-amber-700 hover:bg-amber-700"
          >
            Mis pedidos
          </NuxtLink>

          <!-- CERRAR SESIÓN: borra la cookie de sesión en el servidor -->
          <button
            type="button"
            class="hidden px-4 py-2 text-xs uppercase tracking-[0.15em] text-zinc-700 transition hover:text-amber-700 sm:block"
            @click="cerrarSesion"
          >
            Cerrar sesión
          </button>

        </template>

      </div>

    </nav>
  </header>
</template>