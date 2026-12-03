<script setup lang="ts">
// Sesión actual (nuxt-auth-utils): clear() cierra la sesión en el
// servidor y borra la cookie (mismo patrón que el navbar).
const { clear } = useUserSession()

// Carrito compartido (composable): se vacía para que sus artículos
// no sobrevivan al cierre de sesión.
const { vaciar } = useCarrito()

// Cierra la sesión y lleva al usuario al inicio público
async function cerrarSesion() {
  vaciar()
  await clear()
  navigateTo('/')
}
</script>

<template>

  <div class="min-h-screen bg-[#F7F5F0]">

    <div class="flex min-h-screen">

      <!-- SIDEBAR -->

      <aside class="hidden w-64 shrink-0 bg-[#171717] text-white md:block">

        <div class="border-b border-[#292929] px-7 py-8">

          <p class="text-[16px] tracking-[0.28em]">
            LEFER'S
          </p>

          <p class="mt-1 text-[8px] tracking-[0.4em] text-[#B89A62]">
            ADMINISTRACIÓN
          </p>

        </div>


        <nav class="px-4 py-6">

          <p class="px-3 pb-3 text-[9px] uppercase tracking-[0.25em] text-[#66615A]">
            Gestión
          </p>


          <NuxtLink
            to="/admin"
            class="mb-1 block px-3 py-3 text-sm text-[#AAA69F] transition hover:bg-[#222222] hover:text-white"
          >
            Dashboard
          </NuxtLink>


          <NuxtLink
            to="/admin/pedidos"
            class="mb-1 block px-3 py-3 text-sm text-[#AAA69F] transition hover:bg-[#222222] hover:text-white"
          >
            Pedidos
          </NuxtLink>


          <NuxtLink
            to="/admin/clientes"
            class="mb-1 block px-3 py-3 text-sm text-[#AAA69F] transition hover:bg-[#222222] hover:text-white"
          >
            Clientes
          </NuxtLink>


          <NuxtLink
            to="/admin/productos"
            class="mb-1 block px-3 py-3 text-sm text-[#AAA69F] transition hover:bg-[#222222] hover:text-white"
          >
            Productos
          </NuxtLink>

        </nav>

      </aside>


      <!-- CONTENIDO -->

      <div class="min-w-0 flex-1">

        <header class="flex h-[76px] items-center justify-between border-b border-[#E5E1D8] bg-white px-6">

          <p class="text-[11px] uppercase tracking-[0.18em] text-[#77716A]">
            Panel de administración
          </p>

          <div class="flex items-center">

            <NuxtLink
              to="/"
              class="text-[10px] uppercase tracking-[0.15em] text-[#77716A] hover:text-[#92713A]"
            >
              Ver sitio
            </NuxtLink>

            <!-- CERRAR SESIÓN: vacía el carrito y cierra la sesión del servidor -->
            <button
              type="button"
              class="ml-4 text-[10px] uppercase tracking-[0.15em] text-[#77716A] hover:text-[#92713A]"
              @click="cerrarSesion"
            >
              Cerrar sesión
            </button>

          </div>

        </header>


        <main class="px-6 py-8 md:px-12 md:py-12">
          <slot />
        </main>

      </div>

    </div>

  </div>

</template>