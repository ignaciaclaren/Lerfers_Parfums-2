<template>
  <div>

    <!-- HERO -->
    <section class="relative overflow-hidden bg-zinc-950">

      <!-- Fondo full-bleed: la foto cubre TODO el hero (estilo anuncio de perfume).
           object-right ancla el recorte a la derecha, donde están la botella y la bruma -->
      <div class="absolute inset-0">
        <img
          src="/hero-perfume.jpg"
          alt=""
          class="h-full w-full object-cover object-right"
        >
      </div>

      <!-- Degradado horizontal: protege el texto del lado izquierdo -->
      <div class="absolute inset-0 bg-linear-to-r from-zinc-950 via-zinc-950/70 to-transparent"></div>

      <!-- Refuerzo sutil desde abajo: el borde inferior no compite con la sección clara -->
      <div class="absolute inset-0 bg-linear-to-t from-black/50 to-transparent"></div>

      <div class="absolute -left-32 -top-32 h-96 w-96 rounded-full border border-amber-700/20"></div>

      <div class="absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full border border-amber-700/10"></div>

      <div class="relative z-10 mx-auto flex min-h-[680px] max-w-7xl items-center px-6 py-24">

        <div class="max-w-3xl">

          <p class="mb-6 text-xs uppercase tracking-[0.5em] text-amber-600">
            Lefer's Parfums
          </p>

          <h1 class="text-5xl font-light leading-tight tracking-tight text-white md:text-7xl">
            Una fragancia
            <span class="block text-zinc-400">
              que hable de ti.
            </span>
          </h1>

          <p class="mt-8 max-w-xl text-base leading-7 text-zinc-400">
            Descubre nuestra colección de perfumes y encuentra
            una fragancia que acompañe tu estilo y personalidad.
          </p>

          <div class="mt-10 flex flex-wrap gap-4">

            <NuxtLink
              to="/registro"
              class="inline-flex items-center justify-center border border-zinc-700 px-7 py-4 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:border-amber-700 hover:text-amber-500"
            >
              Registrarse
            </NuxtLink>

          </div>

        </div>

      </div>

    </section>


    <!-- HOMBRE / MUJER -->
    <section class="bg-[#f8f6f1] px-6 py-24">

      <div class="mx-auto max-w-7xl">

        <div class="mb-14 text-center">

          <p class="mb-3 text-xs uppercase tracking-[0.4em] text-amber-700">
            Colecciones
          </p>

          <h2 class="text-4xl font-light tracking-tight">
            Encuentra tu fragancia
          </h2>

          <p class="mx-auto mt-4 max-w-xl text-sm leading-7 text-zinc-500">
            Explora nuestras colecciones de perfumes para hombre y mujer.
          </p>

        </div>


        <div class="grid gap-6 md:grid-cols-2">

          <!-- HOMBRE -->
          <NuxtLink
            to="/catalogo?sexo=hombre"
            class="group relative flex min-h-[440px] overflow-hidden bg-zinc-950 p-10"
          >

            <div class="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent"></div>

            <div class="relative z-10 mt-auto">

              <p class="mb-3 text-xs uppercase tracking-[0.4em] text-amber-600">
                Colección
              </p>

              <h3 class="text-4xl font-light text-white">
                Hombre
              </h3>

              <p class="mt-4 max-w-sm text-sm leading-6 text-zinc-400">
                Fragancias intensas, elegantes y pensadas para cada estilo.
              </p>

              <span class="mt-7 inline-flex items-center text-xs uppercase tracking-[0.2em] text-white transition group-hover:text-amber-600">
                Explorar colección
                <span class="ml-3 transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>

            </div>

          </NuxtLink>


          <!-- MUJER -->
          <NuxtLink
            to="/catalogo?sexo=mujer"
            class="group relative flex min-h-[440px] overflow-hidden bg-[#e7dfd4] p-10"
          >

            <div class="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent"></div>

            <div class="relative z-10 mt-auto">

              <p class="mb-3 text-xs uppercase tracking-[0.4em] text-amber-700">
                Colección
              </p>

              <h3 class="text-4xl font-light text-zinc-950">
                Mujer
              </h3>

              <p class="mt-4 max-w-sm text-sm leading-6 text-zinc-700">
                Fragancias delicadas, sofisticadas y pensadas para cada ocasión.
              </p>

              <span class="mt-7 inline-flex items-center text-xs uppercase tracking-[0.2em] text-zinc-950 transition group-hover:text-amber-700">
                Explorar colección
                <span class="ml-3 transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>

            </div>

          </NuxtLink>

        </div>

      </div>

    </section>


    <!-- PRESENTACIÓN -->
    <section class="bg-white px-6 py-28">

      <div class="mx-auto max-w-3xl text-center">

        <p class="mb-4 text-xs uppercase tracking-[0.4em] text-amber-700">
          Lefer's Parfums
        </p>

        <h2 class="text-4xl font-light tracking-tight">
          Tu aroma también habla de ti
        </h2>

        <p class="mt-6 text-sm leading-7 text-zinc-500">
          Explora diferentes familias aromáticas y descubre
          una fragancia que se adapte a tu estilo.
        </p>

        <NuxtLink
          to="/catalogo"
          class="mt-8 inline-flex border-b border-amber-700 pb-1 text-xs uppercase tracking-[0.2em] transition hover:text-amber-700"
        >
          Explorar catálogo
        </NuxtLink>
      </div>
    </section>
  </div>
</template>