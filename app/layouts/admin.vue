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


          <NuxtLink
            to="/admin/tandas"
            class="mb-1 block px-3 py-3 text-sm text-[#AAA69F] transition hover:bg-[#222222] hover:text-white"
          >
            Tandas
          </NuxtLink>

        </nav>

      </aside>


      <!-- CONTENIDO -->

      <div class="min-w-0 flex-1">

        <header class="flex h-[76px] items-center justify-between border-b border-[#E5E1D8] bg-white px-6">

          <p class="text-[11px] uppercase tracking-[0.18em] text-[#77716A]">
            Panel de administración
          </p>

          <NuxtLink
            to="/"
            class="text-[10px] uppercase tracking-[0.15em] text-[#77716A] hover:text-[#92713A]"
          >
            Ver sitio
          </NuxtLink>

        </header>


        <main>
          <slot />
        </main>

      </div>

    </div>

  </div>

</template>