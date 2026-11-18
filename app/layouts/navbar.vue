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

        <NuxtLink
          to="/pedidos"
          class="text-xs uppercase tracking-[0.15em] text-zinc-600 transition hover:text-amber-700"
        >
          Mis pedidos
        </NuxtLink>

      </div>


      <!-- ACCIONES -->
      <div class="flex items-center gap-3">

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

      </div>

    </nav>
  </header>
</template>