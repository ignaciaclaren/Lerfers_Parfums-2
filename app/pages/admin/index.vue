<script setup lang="ts">

definePageMeta({
  layout: 'admin'
})

</script>


<template>

  <div class="p-6 md:p-10">

    <div class="mb-10">

      <p class="text-[10px] uppercase tracking-[0.35em] text-[#92713A]">
        Resumen
      </p>

      <h1 class="mt-3 text-4xl font-light text-[#171717]">
        Dashboard
      </h1>

    </div>


    <!-- ESTADÍSTICAS -->

    <div class="grid gap-5 md:grid-cols-3">

      <div class="bg-white p-7 ring-1 ring-[#E5E1D8]">

        <p class="text-[10px] uppercase tracking-[0.2em] text-[#8A847C]">
          Pedidos pendientes
        </p>

        <p class="mt-5 text-4xl font-light">
          12
        </p>

      </div>


      <div class="bg-white p-7 ring-1 ring-[#E5E1D8]">

        <p class="text-[10px] uppercase tracking-[0.2em] text-[#8A847C]">
          Clientes registrados
        </p>

        <p class="mt-5 text-4xl font-light">
          48
        </p>

      </div>


      <div class="bg-white p-7 ring-1 ring-[#E5E1D8]">

        <p class="text-[10px] uppercase tracking-[0.2em] text-[#8A847C]">
          Clientes con deuda
        </p>

        <p class="mt-5 text-4xl font-light text-[#92713A]">
          5
        </p>

      </div>

    </div>


    <!-- ACCESOS -->

    <section class="mt-10">

      <h2 class="text-xl font-light">
        Gestión rápida
      </h2>


      <div class="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">

        <NuxtLink
          to="/admin/pedidos"
          class="group bg-white p-6 ring-1 ring-[#E5E1D8] transition hover:ring-[#92713A]"
        >

          <p class="text-sm">
            Pedidos
          </p>

          <p class="mt-3 text-xs text-[#8A847C]">
            Revisar y administrar pedidos.
          </p>

          <span class="mt-6 block text-[10px] uppercase tracking-[0.15em] text-[#92713A]">
            Administrar →
          </span>

        </NuxtLink>


        <NuxtLink
          to="/admin/clientes"
          class="group bg-white p-6 ring-1 ring-[#E5E1D8] transition hover:ring-[#92713A]"
        >

          <p class="text-sm">
            Clientes
          </p>

          <p class="mt-3 text-xs text-[#8A847C]">
            Consultar clientes y deudas.
          </p>

          <span class="mt-6 block text-[10px] uppercase tracking-[0.15em] text-[#92713A]">
            Administrar →
          </span>

        </NuxtLink>


        <NuxtLink
          to="/admin/productos"
          class="group bg-white p-6 ring-1 ring-[#E5E1D8] transition hover:ring-[#92713A]"
        >

          <p class="text-sm">
            Productos
          </p>

          <p class="mt-3 text-xs text-[#8A847C]">
            Gestionar el catálogo.
          </p>

          <span class="mt-6 block text-[10px] uppercase tracking-[0.15em] text-[#92713A]">
            Administrar →
          </span>

        </NuxtLink>


        <NuxtLink
          to="/admin/tandas"
          class="group bg-white p-6 ring-1 ring-[#E5E1D8] transition hover:ring-[#92713A]"
        >

          <p class="text-sm">
            Tandas
          </p>

          <p class="mt-3 text-xs text-[#8A847C]">
            Gestionar compras al proveedor.
          </p>

          <span class="mt-6 block text-[10px] uppercase tracking-[0.15em] text-[#92713A]">
            Administrar →
          </span>

        </NuxtLink>

      </div>

    </section>

  </div>

</template>